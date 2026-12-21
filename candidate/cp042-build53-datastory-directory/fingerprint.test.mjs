import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFile, access} from "node:fs/promises";
import packed from "./fingerprint-runtime.js";
const {createRustHasher,listSuitcaseFiles,fingerprintSelected,fingerprintCSV,wasmBytes,wasmSha256}=packed;

const CAP = 4*1024*1024;
const digest = bytes => createHash("sha256").update(bytes).digest("hex");
function hostTestHasher() {
  let hash;
  return {capacity:CAP, reset(){hash=createHash("sha256");}, update(bytes){hash.update(bytes);}, finish(){return hash.digest("hex");}};
}
function fixture(entries) {
  const files = new Map();
  for (const [name, bytes] of entries) {
    const h = {
      kind:"file",
      file:new File([bytes],name,{lastModified:123}),
      async getFile(){return this.file;},
      async isSameEntry(other){return this===other;}
    };
    files.set(name,h);
  }
  const directory = {
    kind:"directory",
    async *entries(){yield ["ignored-directory",{kind:"directory"}];yield* files.entries();},
    async getFileHandle(name){if(!files.has(name)) throw Error("Missing file: "+name); return files.get(name);}
  };
  return {directory,files};
}
const binary = Uint8Array.from({length:CAP+71}, (_,i)=>i%251);

test("root inventory, selected files, binary/empty content, CSV quoting and chunk boundary", async () => {
  const {directory} = fixture([["A,quoted\"é.csv",binary],["empty.bin",new Uint8Array()],["not chosen.txt","ignored"]]);
  const inventory=await listSuitcaseFiles(directory);
  assert.equal(inventory.length,3);
  const chosen=inventory.slice(0,2), updates=[];
  const h=hostTestHasher(), original=h.update;
  h.update = bytes=>{updates.push(bytes.length);original(bytes);};
  const out=await fingerprintSelected(directory,chosen,h);
  assert.deepEqual(updates,[CAP,71]);
  assert.deepEqual(out.rows,[
    {name:'A,quoted"é.csv',sha256:digest(binary)},
    {name:"empty.bin",sha256:digest("")}
  ]);
  assert.equal(out.csv,'Filename,SHA-256\n"A,quoted""é.csv",'+digest(binary)+'\n"empty.bin",'+digest("")+'\n');
});

test("cancellation withholds complete CSV",async()=>{
  const {directory}=fixture([["large.csv",binary]]);
  const controller=new AbortController();
  await assert.rejects(fingerprintSelected(directory,await listSuitcaseFiles(directory),hostTestHasher(),{
    signal:controller.signal,progress(event){if(event.done===CAP)controller.abort();}
  }),{name:"AbortError"});
});
test("missing or replaced file, selection from wrong directory, duplicates rejected",async()=>{
  const {directory,files}=fixture([["x","a"]]);
  const selected=await listSuitcaseFiles(directory);
  const different=fixture([["x","b"]]);
  await assert.rejects(fingerprintSelected(different.directory,selected,hostTestHasher()),/changed/);
  await assert.rejects(fingerprintSelected(directory,[selected[0],selected[0]],hostTestHasher()),/duplicate/);
  await assert.rejects(fingerprintSelected(directory,[],hostTestHasher()),/at least one/);
  files.delete("x");
  await assert.rejects(fingerprintSelected(directory,selected,hostTestHasher()),/Missing/);
});
test("metadata changes withhold CSV",async()=>{
  const {directory,files}=fixture([["x","a"]]);
  await assert.rejects(fingerprintSelected(directory,await listSuitcaseFiles(directory),hostTestHasher(),{
    progress({done}){if(done===1)files.get("x").file=new File(["b"],"x",{lastModified:456});}
  }),/changed/);
});
test("invalid digest and repeated output name fail; multiline names escaped",()=>{
  assert.throws(()=>fingerprintCSV([{name:"x",sha256:"not a digest"}]),/Invalid/);
  const row={name:"x",sha256:digest("x")};
  assert.throws(()=>fingerprintCSV([row,row]),/duplicate/);
  assert.equal(fingerprintCSV([{...row,name:"x\ny"}]),'Filename,SHA-256\n"x\ny",'+row.sha256+'\n');
});

test("actual packed Rust WASM vs independent Node SHA-256 oracle: empty, binary, and multi-chunk",async()=>{
  assert.equal(digest(wasmBytes),wasmSha256);const h=await createRustHasher(wasmBytes);
  const {directory}=fixture([["abc.txt","abc"],["binary.bin",binary],["empty",new Uint8Array()],["unicode","雪🖖\r\n"]]);
  const result=await fingerprintSelected(directory,await listSuitcaseFiles(directory),h);
  const references = [digest("abc"),digest(binary),digest(""),digest("雪🖖\r\n")];
  assert.deepEqual(result.rows.map(r=>r.sha256),references);
});
