'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs');
const calc=require('./calc-core.js'),wf=require('./workflow-core.js'),ui=require('./letter-case-ui.js');
const csv=x=>!x||/[,"\r\n]/.test(x)?'"'+x.replaceAll('"','""')+'"':x;
const values=['  éCOLE-mONTrÉAL! ÇA VA? ','hello. "WORLD"\nBYE!','o’NEILL  déjà-vu  🦊abc','', 'NA','123 ! 🦊','Straße','İ','a,b"c'];
const modes={
 UPPER:['  ÉCOLE-MONTRÉAL! ÇA VA? ','HELLO. "WORLD"\nBYE!','O’NEILL  DÉJÀ-VU  🦊ABC','','','123 ! 🦊','STRASSE','İ','A,B"C'],
 LOWER:['  école-montréal! ça va? ','hello. "world"\nbye!','o’neill  déjà-vu  🦊abc','','','123 ! 🦊','straße','i\u0307','a,b"c'],
 SENTENCE_CASE:['  École-montréal! Ça va? ','Hello. "World"\nBye!','O’neill  déjà-vu  🦊abc','','','123 ! 🦊','Straße','I\u0307','A,b"c'],
 TITLE_CASE:['  École-Montréal! Ça Va? ','Hello. "World"\nBye!','O’neill  Déjà-Vu  🦊Abc','','','123 ! 🦊','Straße','I\u0307','A,b"c']
};
async function run(mode,settings={}){
 const alias='Téxt "name" \\ path', header=new TextEncoder().encode('\ufeff'+csv(alias)+'\n'), file=new Blob([header,values.map(x=>csv(x)+'\n').join('')]);
 const program=ui.program(mode,alias),m=calc.model({outputs:['Changed'],settings:{...calc.defaults(),program,blankIsMissing:false,missingMarkers:['NA'],outputType:'TEXT',...settings}});
 assert.deepEqual(m.columns,[alias]);
 const job={...m,shape:'calc',store:'Example.csv',name:'Letter case',notes:''};
 const exported=wf.serialize({main:['Main'],procedures:[{name:'Main',calls:[job.name]}],subprocedures:[job]});
 assert.deepEqual(wf.parse(exported).jobs[0].settings,m.settings);
 const parts=[],r=await calc.run(m,[{alias,header,file}],{expected:values.length,write:async(_,b)=>parts.push(Buffer.from(b))});return {r,text:Buffer.concat(parts).toString()};
}
for(const [mode,out] of Object.entries(modes))test('case GUI generates the same qualified DS-CALC program: '+mode,async()=>{
 const {r,text}=await run(mode);assert.equal(r.rows,values.length);assert.equal(r.missing,1);assert.equal(r.errors,0);assert.equal(text,out.map(x=>csv(x)+'\n').join(''));assert.equal(r.empty,2);
});
test('strict case configuration, arity, missing and policy handling',async()=>{
 for(const bad of ['','FETCH','UPPER(); RETURN LOWER'])assert.throws(()=>ui.program(bad,'Name'));
 for(const bad of ['','x\nx','\ud800'])assert.throws(()=>ui.program('UPPER',bad));
 for(const f of calc.functions.filter(x=>['UPPER','LOWER','TITLE_CASE','SENTENCE_CASE'].includes(x))){assert.throws(()=>calc.references('RETURN '+f+'();'));assert.throws(()=>calc.references('RETURN '+f+'("a","b");'));}
 await assert.rejects(run('SENTENCE_CASE',{missingPolicy:'abort'}),/missing result refused/);
 const {r}=await run('TITLE_CASE',{blankIsMissing:true});assert.equal(r.missing,2);
});
test('case conversion surface and runtime fingerprint',()=>{
 assert.deepEqual(ui.choices.map(x=>x[0]),Object.keys(modes));assert.equal(calc.hash,'1b8e1c71d09151931625df5ffc87127a39c847c52120de399cbea08e21889863');
 const launcher=fs.readFileSync(require.resolve('./index.html'),'utf8');assert(launcher.includes('changelettercase'));
 const ai=fs.readFileSync(require.resolve('./DS-WORKFLOW-LANGUAGE-REFERENCE.md'),'utf8'),html=fs.readFileSync(require.resolve('./ai/index.html'),'utf8');
 for(const f of Object.keys(modes)){assert(ai.includes(f+'('));assert(html.includes(f+'('));}
});
