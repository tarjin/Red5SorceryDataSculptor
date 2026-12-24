"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),vm=require("node:vm");
const candidate=__dirname,production=path.resolve(candidate,"../../app");
function fixture(source){
 const ids=new Map(),created=[],document={
  head:{append(){}},
  body:{append(node){node.isConnected=true;if(node.id)ids.set(node.id,node);}},
  getElementById:id=>ids.get(id)||null
 };
 function el(tag,text){
  const node={tag,textContent:text,children:[],attributes:{},handlers:{},isConnected:true,open:false,
   setAttribute(k,v){this.attributes[k]=v;},
   append(...children){this.children.push(...children);},after(child){this.afterNode=child;},
   addEventListener(event,handler){this.handlers[event]=handler;},
   contains(target){return this===target||this.children.some(c=>c.contains(target));},
   focus(){document.activeElement=this;},showModal(){this.open=true;},
   close(){this.open=false;this.handlers.close?.();},remove(){this.isConnected=false;ids.delete(this.id);}
  };created.push(node);return node;
 }
 const start=source.indexOf("function installDirectoryMore(exportButton){"),end=source.indexOf("\nfunction edit(target,f,state){",start);
 assert(start>=0&&end>start);
 const install=vm.runInNewContext("("+source.slice(start,end).trim()+")",{el,document});
 const exportButton=el("button","Publish SDIR snapshot");install(exportButton);
 return {document,more:exportButton.afterNode,created};
}
for(const dir of [candidate,production]){
 test(path.basename(dir)+": optional directory action has no transfer or execution",()=>{
  const source=fs.readFileSync(path.join(dir,"directory-ui.js"),"utf8"),launcher=fs.readFileSync(path.join(dir,"index.html"),"utf8");
  assert(launcher.includes('["directory-ui.js","'+crypto.createHash("sha256").update(source).digest("hex")+'"]'));
  assert(source.includes("exportButton.onclick=()=>publish(target,s);installDirectoryMore(exportButton);"));
  const {document,more,created}=fixture(source);
  const [summary,panel]=more.children,[button]=panel.children;
  assert.equal(summary.textContent,"More ");assert.equal(summary.attributes["aria-label"],"More directory actions");
  assert.equal(button.textContent,"Cloak Files");assert.equal(more.open,false);
  assert.equal(document.getElementById("ds65-cloak-dialog"),null);
  more.open=true;button.onclick();assert.equal(more.open,false);
  const dialog=document.getElementById("ds65-cloak-dialog");
  assert(dialog&&dialog.open);
  const [title,description,link,note]=dialog.children;
  assert.equal(title.children[0].textContent,"Cloak Files");
  assert.equal(description.textContent,"Conceal sensitive files using advanced steganography. Local processing, no cloud uploads.");
  assert.equal(link.href,"https://cloakyoursecrets.com/");assert.equal(link.target,"_blank");assert.equal(link.rel,"noopener noreferrer");
  assert.equal(note.textContent,"No files are transferred from Data Sculptor.");
  assert(!created.some(el=>["form","input","iframe","script"].includes(el.tag)));
  button.onclick();assert.equal(document.getElementById("ds65-cloak-dialog"),dialog,"no duplicate modal");
  title.children[1].onclick();assert.equal(document.getElementById("ds65-cloak-dialog"),null);assert.equal(document.activeElement,summary);
  more.open=true;let prevented=false;more.handlers.keydown({key:"Escape",preventDefault(){prevented=true}});assert(prevented&&!more.open);
 });
}
