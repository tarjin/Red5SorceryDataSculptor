const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'.build84-test'),candidate=path.join(root,'candidate/cp042-build84-workflow-governance'),docs=path.join(candidate,'docs');
const ctx={TextEncoder,TextDecoder,console};vm.createContext(ctx);
for(let i of [5,6,7,0])vm.runInContext(fs.readFileSync(path.join(dir,'component-'+i+'.js'),'utf8'),ctx);
const core=vm.runInContext('ds30Core()',ctx),intent={purpose:'Demonstrate the documented example on an authorized local Suitcase.',certifierId:'Example Analyst'};
const examples=path.join(docs,'examples');
for(const file of fs.readdirSync(examples).filter(n=>n.endsWith('.dsworkflow'))){
 const p=path.join(examples,file);fs.writeFileSync(p,core.flatText(fs.readFileSync(path.join(root,'app/docs/examples',file),'utf8'),intent));
}
const mdp=path.join(docs,'DATA-SCULPTOR-HANDBOOK.md');
let md=fs.readFileSync(path.join(root,'app/docs/DATA-SCULPTOR-HANDBOOK.md'),'utf8'),changed=0;
md=md.replace(/(```text\n)(REQUIRES\n[\s\S]*?)(\n```)/g,(all,open,body,close)=>{
 try{const n=core.flatText(body,intent);changed++;return open+n.trimEnd()+close;}
 catch(e){console.error('Unconverted complete example:',body.slice(0,100),e.message);throw e;}
});
fs.writeFileSync(mdp,md); console.log('Converted 11 example files and '+changed+' Handbook code blocks');
