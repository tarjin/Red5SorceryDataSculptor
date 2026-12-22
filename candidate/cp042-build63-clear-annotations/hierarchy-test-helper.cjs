/* Independent CSV decoder and logical-node reconstruction for qualification only. */
const assert=require("node:assert/strict");
function csv(text){
 const data=[];let line=[],field="",quote=false,closed=false;
 for(let i=0;i<text.length;i++){const c=text[i];if(quote){if(c==='"'){if(text[i+1]==='"'){field+='"';i++}else{quote=false;closed=true}}else field+=c;continue}
 if(c==='"'&&!field&&!closed){quote=true;continue}if(c===","||c==="\n"){line.push(field);field="";closed=false;if(c==="\n"){data.push(line);line=[]}continue}assert(!closed,"characters after closing CSV quote");field+=c}
 assert(!quote&&!line.length&&!field,"unterminated CSV");return data;
}
function reconstruct(text){
 const rows=csv(text),header=rows.shift();
 assert.deepEqual(header,["Node path","Parent path","Sibling order","Edge","Key","Key encoding","Node kind","Value","Value encoding","Vector item kind","Vector count","Schema path"]);
 const map=new Map(),roots=[];
 const decode=(value,encoding)=>encoding==="JSON_STRING"?JSON.parse(value):value;
 for(const r of rows){assert.equal(r.length,12);const [path,parent,ordinal,edge,key,ke,kind,value,ve,itemKind,count]=r;assert(!map.has(path));const i=Number(ordinal);assert(Number.isSafeInteger(i)&&i>0);assert.equal(path,parent?parent+"."+i:String(i));const n={kind,children:[],value:null};map.set(path,n);
  if(ve==="VECTOR"){assert.equal(kind,"ARRAY");const elements=value.split("|~|");assert.equal(elements.length,Number(count));for(const part of elements)n.children.push({node:part==="__DS_NULL__"?{kind:"NULL"}:{kind:itemKind,value:part==="__DS_EMPTY_STRING__"?"":part}})}
  else if(ve!=="NONE")n.value=decode(value,ve);
  if(edge==="ROOT"){assert.equal(parent,"");assert.equal(i,roots.length+1);roots.push(n)}
  else{const p=map.get(parent);assert(p,"parent must precede child");assert.equal(i,p.children.length+1);assert.equal(edge,p.kind==="OBJECT"?"MEMBER":"ELEMENT");p.children.push({key:edge==="MEMBER"?decode(key,ke):undefined,node:n})}
 }
 const canonical=n=>n.kind==="OBJECT"?["OBJECT",n.children.map(c=>[c.key,canonical(c.node)])]:["ARRAY","MAP"].includes(n.kind)?[n.kind,n.children.map(c=>canonical(c.node))]:n.kind==="NULL"?["NULL",null]:[n.kind,n.value];
 return {roots:roots.map(canonical),rows};
}
module.exports={csv,reconstruct};
