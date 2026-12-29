const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),{webcrypto}=require('crypto');
const root=path.resolve(__dirname,'..'),candidate='/candidate/cp042-build84-workflow-governance/';
const html=fs.readFileSync(path.join(root,candidate,'index.html'),'utf8');
const code=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
const status={textContent:'',setAttribute(){}};
let written,parts;
const context={console,TextEncoder,TextDecoder,URL,crypto:webcrypto,location:{href:'http://localhost'+candidate,origin:'http://localhost',pathname:candidate},document:{getElementById:()=>status,open(){},write(s){written=s},close(){}},fetch:async url=>{
 const p=path.join(root,new URL(url,'http://localhost').pathname);
 if(!fs.existsSync(p))return {ok:false,status:404};
 let b=fs.readFileSync(p);return {ok:true,text:async()=>b.toString(),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
},capture:(...p)=>{parts=p}};
(async()=>{
 await vm.runInNewContext(code.replace(' const end=runtime.lastIndexOf("})();");',' capture(core,ui,governanceCore,governanceUI,navigationUI,maskCore,buildCore,normCore);\n const end=runtime.lastIndexOf("})();");'),context);
 assert(written,status.textContent);
 assert(parts,'Composer did not reach Build 84');
 fs.mkdirSync(path.join(root,'.build84-test'),{recursive:true});
 fs.writeFileSync(path.join(root,'.build84-test','composed.html'),written);
 for(let i=0;i<parts.length;i++)fs.writeFileSync(path.join(root,'.build84-test','component-'+i+'.js'),parts[i]);
 console.log('PASS pinned runtime and all composer anchors');
 for(let i=0;i<parts.length;i++)new vm.Script(parts[i]);
 for(const m of written.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
 console.log('PASS composed JS component and outer runtime syntax');
})().catch(e=>{console.error(e);process.exitCode=1});
