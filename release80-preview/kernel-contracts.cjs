const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),vm=require('node:vm');
const source=fs.readFileSync('candidate/cp042-build80-random-sampling/build-csv-ui.js','utf8');
const bytes=Buffer.from(source.match(/const DS79_WASM_B64="([^"]+)"/)[1],'base64');
assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),source.match(/const DS79_WASM_SHA="([^"]+)"/)[1]);
(async()=>{
 const k=(await WebAssembly.instantiate(bytes)).instance.exports,cap=k.ds79_cap();
 const push=(raw,bits,split,width)=>{
  k.ds79_reset(width);let pos=0,pieces=[];
  while(pos<raw.length){
   const chunk=raw.subarray(pos,pos+split),i=Math.max(0,Number(k.ds79_record())-1),end=Math.min(bits.length,i+chunk.length+1);
   const mask=Buffer.from(bits.slice(i,end).map(x=>x+'\n').join(''));
   new Uint8Array(k.memory.buffer,k.ds79_input(),chunk.length).set(chunk);new Uint8Array(k.memory.buffer,k.ds79_mask(),mask.length).set(mask);
   assert.equal(k.ds79_push(chunk.length,BigInt(i),end-i),0);pieces.push(Buffer.from(new Uint8Array(k.memory.buffer,k.ds79_out(),k.ds79_len())));pos+=chunk.length;
  }
  assert.equal(k.ds79_finish(),0);assert.equal(k.ds79_record(),BigInt(bits.length+1));assert.equal(k.ds79_kept(),BigInt(bits.filter(Boolean).length+1));return Buffer.concat(pieces);
 };
 // BOM in first window; quote pairs, multiline, CRLF boundary and no final newline.
 const header='\uFEFFA,B\r\n',rows=['1,"a,\r\nb"\r\n','2,"q""z"\r\n','3,final'],raw=Buffer.from(header+rows.join(''));
 for(const split of [3,4,5,7,16,17,cap])for(const bits of [[0,0,0],[1,0,1],[1,1,1]])assert.deepEqual(push(raw,bits,split,2),Buffer.from(header+rows.filter((_,i)=>bits[i]).join('')));
 const big='1,"'+'a'.repeat(cap+101)+'\nq"\r\n';const long=Buffer.from(header+big+rows[2]);assert.deepEqual(push(long,[1,0],cap,2),Buffer.from(header+big));assert.deepEqual(push(long,[0,1],cap,2),Buffer.from(header+rows[2]));
 for(const badlyFormed of ['A,B\n1\n','A,B\n1,a"b\n','A,B\n1,"a"x\n','A,B\n1,2\rX,Y\n','A,B\n1,"unterminated']){
  assert.throws(()=>push(Buffer.from(badlyFormed),[1],cap,2));
 }
 console.log('PASS: compiled SIMD streaming kernel; exact bytes for all/zero/some rows, quote/CRLF/EOF and >1MiB record boundaries, malformed records refused');
})().catch(e=>{console.error(e);process.exitCode=1});
