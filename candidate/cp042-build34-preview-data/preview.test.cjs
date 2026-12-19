const {test}=require("node:test"),assert=require("node:assert/strict"),{File}=require("node:buffer");
const preview=require("./preview-core"),compiler=require("./build-csv-core"),maskCore=require("./mask-core");
const alphabet="ABCDFGHIJKLMNOPQRSTUVWXYZabcdfghijklmnopqrstuvwxyz!@#$%^&*(){}[]";
const encode=(v,w)=>{let s="";for(let i=0;i<w;i++){s=alphabet[v%64]+s;v=Math.floor(v/64)}return s;};
const quote=s=>s===""||/[",\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;
const entry=(kind,name,body,header=null)=>({kind,name,alias:name,header,file:new File([body],name,{lastModified:1})});
function rid(n,alter=-1){
 const w=Math.max(1,Math.ceil(Math.log2(Math.max(1,n))/6)),step=w+1,h=Buffer.from("\uFEFFN="+n+"\n"),b=Buffer.alloc(n*step);
 for(let i=0;i<n;i++){b.write(encode(i===alter?i+1:i,w),i*step,"ascii");b[i*step+w]=10;}
 return entry("rid","rid",Buffer.concat([h,b]));
}
const col=(name,values)=>{let h=Buffer.from("\uFEFF"+quote(name)+"\n");return entry("col",name,Buffer.concat([h,Buffer.from(values.map(v=>quote(v)+"\n").join(""))]),h)};
const colRaw=(name,body)=>{let h=Buffer.from("\uFEFF"+quote(name)+"\n");return entry("col",name,Buffer.concat([h,Buffer.from(body)]),h)};
const mask=(name,n,pred)=>{const b=Buffer.alloc(7+n*2);Buffer.from("\uFEFFMSK\n").copy(b);for(let i=0;i<n;i++){b[7+i*2]=pred(i)?49:48;b[8+i*2]=10;}return entry("mask",name,b);};
async function session({n,columns,masks=[],expr="",cache,identity,guard,namespace="test"}){
 const tree=compiler.parse(expr),s=new preview.Session({kernel:await preview.create(),maskKernel:tree?await maskCore.create():null,compiler,cache:cache||new preview.IndexCache(),namespace,rid:identity||rid(n),columns,masks,tree,guard});
 await s.inspect();return s;
}
test("original decimal Row Numbers, source and derived text plus independent display masks",async()=>{
 const values=["","001","a, b","quote \"here\"","line\nnext","é 🍁","\ufeffvalue","  ","AMB"];
 const c=col("raw",values),d=col("derived",values.map((_,i)=>"v"+i)),m=mask("M",values.length,i=>i%2===0);
 const s=await session({n:values.length,columns:[d,m,c],masks:[m]});
 const all=await s.find(0,values.length-1,1000),page=await s.page(all);
 assert.deepEqual(page.map(r=>r.rowNumber),values.map((_,i)=>String(i)));
 assert.deepEqual(page.map(r=>r.cells.map(c=>c.text)),values.map((v,i)=>["v"+i,i%2===0?"1":"0",v]));
 assert.deepEqual(preview.range("0002","8",values.length),[2,8]);assert.throws(()=>preview.range("8","9",values.length));
 assert.throws(()=>preview.range("9","8",values.length));assert.throws(()=>preview.range("1.5","8",values.length));
});
test("first/last 1,000 matching rows and inclusive range, nested Boolean and repeated refs",async()=>{
 const n=5000,a=mask("A",n,i=>i%2===0),b=mask("B",n,i=>i%3===0),c=col("C",Array.from({length:n},(_,i)=>"row "+i));
 const s=await session({n,columns:[c,a],masks:[a,b],expr:"('A' XOR 'B') AND NOT ('A' AND 'B')"});
 const oracle=Array.from({length:n},(_,i)=>i).filter(i=>(i%2===0)!==(i%3===0));
 const first=await s.find(0,n-1,1000),last=(await s.find(0,n-1,1000,true)).reverse(),r=await s.find(12,139,250);
 assert.deepEqual(first,oracle.slice(0,1000));assert.deepEqual(last,oracle.slice(-1000));assert.deepEqual(r,oracle.filter(i=>i>=12&&i<=139));
 const page=await s.page(last.slice(0,50),true);assert.deepEqual(page.map(r=>r.cells[0].text),last.slice(0,50).map(i=>"row "+i));
 assert.deepEqual(page.map(r=>r.rowNumber),last.slice(0,50).map(String));assert(s.cache.bytes<preview.INDEX_BUDGET);
});
test("zero matches, empty Store, sparse masks, and cursor scan direction",async()=>{
 const n=100000,a=mask("A",n,i=>i%9999===0),c=colRaw("C","x\n".repeat(n));
 const s=await session({n,columns:[c],masks:[a],expr:"'A' AND NOT 'A'"});assert.deepEqual(await s.find(0,n-1,1000),[]);
 const sparse=await session({n,columns:[c],masks:[a],expr:"'A'"});
 assert.deepEqual(await sparse.find(0,n-1,3,true),[99990,89991,79992]);
 assert.deepEqual(await sparse.find(10000,89990,3),[19998,29997,39996]);assert.deepEqual(await sparse.find(10000,39995,3,true),[29997,19998]);
 const empty=await session({n:0,columns:[col("C",[])]});assert.deepEqual(await empty.find(0,-1,1000),[]);assert.deepEqual(await empty.page([]),[]);
});
test("one million logical records, cold last validates EOF, warm checkpoint seeks far less",async()=>{
 const n=1_000_000,c=colRaw("C",'"a,\nline"\n'.repeat(n)),identity=rid(n),cache=new preview.IndexCache();
 const s=await session({n,columns:[c],identity,cache});const cold=await s.page([n-1000,n-999],true);
 assert.deepEqual(cold.map(r=>r.cells[0].text),["a,\nline","a,\nline"]);
 assert.equal(s.stats.logicalRows,n);assert(s.stats.colBytes>=c.file.size);
 const warm=await session({n,columns:[c],identity,cache});const p=await warm.page([n-998,n-997],true);
 assert.deepEqual(p.map(r=>r.rowNumber),[String(n-998),String(n-997)]);assert.equal(warm.stats.checkpointHits,1);
 assert(warm.stats.colBytes<s.stats.colBytes/20);assert(cache.bytes<=preview.INDEX_BUDGET);
 console.log("1M synthetic cold COL bytes:",s.stats.colBytes,"warm:",warm.stats.colBytes,"checkpoint bytes:",cache.bytes);
});
test("multibyte prefix and exact full value, clipboard quoting",async()=>{
 const value="🍁".repeat(1000)+"\nend",c=col("C",[value,"x"]),s=await session({n:2,columns:[c]});
 const page=await s.page([0]);assert(page[0].cells[0].truncated);assert(page[0].cells[0].text.endsWith("🍁"));
 assert.equal(await s.full(c,0),value);assert.equal(preview.tsv('a\t"b\n'),'"a\t""b\n"');
});
test("malformed encountered CSV and mask tokens, wrong identity and short/extra records refused",async()=>{
 for(const body of ["bad,record\n","\"a\"\n","a\nextra\n","\"open\n","\n",""]){
  if(!body){await assert.rejects(session({n:1,columns:[colRaw("C",body)]}));continue;}
  const s=await session({n:1,columns:[colRaw("C",body)]});await assert.rejects(s.page([0],true));
 }
 const badUtf=entry("col","C",Buffer.concat([Buffer.from("\uFEFFC\n"),Buffer.from([0xc0,0x80,10])]),Buffer.from("\uFEFFC\n"));
 const t=await session({n:1,columns:[badUtf]});await assert.rejects(t.page([0],true));
 const badMask=entry("mask","M","\uFEFFMSK\n1\n2\n0\n"),s=await session({n:3,columns:[col("C",["a","b","c"])],masks:[badMask],expr:"'M'"});await assert.rejects(s.find(0,2,1));
 await assert.rejects(session({n:5,columns:[colRaw("C","a\n".repeat(5))],identity:rid(5,2)}),/Row Number identity/);
});
test("guard cancellation and bounded cache eviction",async()=>{
 let cancel=false;const s=await session({n:5000,columns:[colRaw("C","x\n".repeat(5000))],guard:()=>{if(cancel)throw Error("cancelled")}});
 cancel=true;await assert.rejects(s.page([0]),/cancelled/);
 const cache=new preview.IndexCache(32768);for(let i=0;i<20;i++)cache.get(String(i),1_000_000,5);assert(cache.bytes<=32768);assert(cache.entries.size<20);
});

test("500 available columns, viewport jumps and decoded payload budget",async()=>{
 const n=250,total=500,entries=Array.from({length:total},(_,i)=>col("C"+(i+1),Array.from({length:n},(_,r)=>i+":"+r)));
 const first=preview.columnWindow(total,n,0,960),last=preview.columnWindow(total,n,(total-1)*preview.COL_WIDTH,960);
 assert.equal(first.start,0);assert.equal(last.end,total);assert(last.start>32);
 assert(first.end-first.start<32&&last.end-last.start<32);
 const wide=preview.columnWindow(total,n,0,100000);
 assert((wide.end-wide.start)*n*preview.DISPLAY<=preview.PAGE_BYTES);
 const cache=new preview.IndexCache(),identity=rid(n);
 for(const w of [first,last]){
   const s=await session({n,columns:entries.slice(w.start,w.end),identity,cache});
   const page=await s.page([0,249]);
   assert.equal(page[0].cells[0].text,w.start+":0");assert.equal(page[1].cells.at(-1).text,(w.end-1)+":249");
   assert.equal(s.columns.length,w.end-w.start);
 }
 const over=await session({n,columns:entries.slice(0,33),identity});
 await assert.rejects(over.page(Array.from({length:n},(_,i)=>i)),/viewport byte budget/);
});

test("100 selected data columns or displayed masks; wider Store choices remain available",()=>{
 const refs=Array.from({length:500},(_,i)=>"C"+(i+1));
 const selected=preview.defaultSelection(refs);assert.equal(selected.length,100);
 preview.validateSelection(selected);assert.throws(()=>preview.validateSelection(refs),/at most 100/);
 assert.throws(()=>preview.toggleSelection(selected,"Mask",true),/at most 100/);
 const fewer=preview.toggleSelection(selected,"C100",false);
 const withMask=preview.toggleSelection(fewer,"Mask",true);assert.equal(withMask.length,100);
 assert.equal(withMask.at(-1),"Mask");assert.throws(()=>preview.toggleSelection(withMask,"C500",true),/at most 100/);
 const far=preview.toggleSelection(preview.toggleSelection(withMask,"C99",false),"C500",true);
 assert.equal(far.length,100);assert.equal(far.at(-1),"C500");assert.equal(refs.length,500);
});
