/* Build 60: schema-aware Parquet hierarchy projection using pinned Build 59 decoder. */
(function(root,factory){"use strict";const common=typeof module!=="undefined"&&module.exports,api=factory(common?require("./parquet-import-core.js"):root.DS59Parquet,common?require("./hierarchy-import-core.js"):root.DS60Hierarchy,common?require("./parquet-vendor.js"):root.DS59ParquetVendor);if(common)module.exports=api;else root.DS60ParquetHierarchy=api;})(globalThis,(P,H,V)=>{
"use strict";
const fail=s=>{throw Error(s)},abort=s=>{if(s?.aborted)throw new DOMException("Conversion cancelled","AbortError")},enc=new TextEncoder();
const {LIMIT,integer}=P,encodePath=parts=>"/"+parts.map(x=>x.replaceAll("~","~0").replaceAll("/","~1")).join("/");
function validateName(n){if(typeof n!=="string"||!n.length||n.length>512||n.includes(".")||n.includes("\ufffd")||/[\x00-\x1f]/.test(n))fail("Unqualified Parquet schema name (empty, dotted, invalid or control character)");}
function descriptor(node,depth=1){
 const e=node.element,l=e.logical_type?.type,c=e.converted_type;validateName(e.name);
 if(depth>H.LIMIT.depth-1)fail("Parquet hierarchy depth exceeds bound");
 if(!["REQUIRED","OPTIONAL"].includes(e.repetition_type))fail("Legacy or unannotated REPEATED field not qualified");
 const base={name:e.name,path:node.path,nullable:e.repetition_type==="OPTIONAL",repetition:e.repetition_type,physical:e.type??"GROUP",logical:e.logical_type??null,converted:c??null,fieldId:e.field_id??null,typeLength:e.type_length??null};
 if(!node.children.length){const k=P.kind(e);if(!k.kind||k.reason)fail(k.reason||"Unsupported leaf");return {...base,...k}}
 if(e.type)fail("Unexpected physical type on group");
 if(l==="LIST"||c==="LIST"){
  if(node.children.length!==1)fail("Noncanonical LIST structure");
  const list=node.children[0];if(list.element.name!=="list"||list.element.type||list.element.repetition_type!=="REPEATED"||list.children.length!==1||list.children[0].element.name!=="element"||list.element.logical_type||list.element.converted_type)fail("Legacy/noncanonical LIST encoding not qualified");
  return {...base,kind:"array",item:descriptor(list.children[0],depth+1)};
 }
 if(l==="MAP"||c==="MAP"){
  const kv=node.children[0];
  if(node.children.length!==1||kv.element.name!=="key_value"||kv.element.type||kv.element.repetition_type!=="REPEATED"||kv.children.length!==2||kv.children[0].element.name!=="key"||kv.children[1].element.name!=="value"||kv.children[0].element.repetition_type!=="REQUIRED"||kv.element.logical_type||kv.element.converted_type&&kv.element.converted_type!=="MAP_KEY_VALUE")fail("Legacy/noncanonical MAP encoding not qualified");
  return {...base,kind:"map",key:descriptor(kv.children[0],depth+2),value:descriptor(kv.children[1],depth+2),entryPath:kv.path};
 }
 if(l||c)fail("Unsupported group annotation: "+(l??c));
 const names=new Set(),children=node.children.map(n=>{if(names.has(n.element.name))fail("Duplicate struct member key");names.add(n.element.name);return descriptor(n,depth+1)});
 return {...base,kind:"object",children};
}
function leaves(d){if(d.kind==="array")return leaves(d.item);if(d.kind==="map")return [...leaves(d.key),...leaves(d.value)];if(d.kind==="object")return d.children.flatMap(leaves);return [d]}
async function inspect(file,{signal,observe}={}){
 const initial=await P.inspect(file,{signal,observe}),tree=V.parquetSchema(initial.metadata),columns=tree.children.map(node=>{
  const base={name:node.element.name,physical:node.element.type??"GROUP",logical:node.element.logical_type??null,converted:node.element.converted_type??null,codecs:[],compressedBytes:0,uncompressedBytes:0};
  try{const schema=descriptor(node);return {...base,kind:schema.kind,schema,leafCount:leaves(schema).length}}catch(e){return {...base,reason:e.message}}
 });
 const byName=new Map(columns.map(c=>[c.name,c])),byPath=new Map();
 for(const c of columns)if(c.schema)for(const leaf of leaves(c.schema)){const path=JSON.stringify(leaf.path);if(byPath.has(path))fail("Duplicate leaf physical path");byPath.set(path,{c,leaf})}
 for(const group of initial.metadata.row_groups){const n=integer(group.num_rows,"row group rows"),found=new Set();
  for(const chunk of group.columns){const m=chunk.meta_data,c=byName.get(m?.path_in_schema?.[0]);if(!c)fail("Unknown Parquet chunk");if(!c.schema)continue;
   const path=JSON.stringify(m.path_in_schema),match=byPath.get(path);if(!match||match.c!==c||found.has(path)||match.leaf.physical!==m.type)fail("Parquet nested schema/chunk mismatch");found.add(path);
   const values=integer(m.num_values,"leaf value count"),compressed=integer(m.total_compressed_size,"compressed chunk bytes"),uncompressed=integer(m.total_uncompressed_size,"uncompressed chunk bytes"),start=integer(m.dictionary_page_offset||m.data_page_offset,"chunk offset");if(values<n||start<4||start+compressed>initial.footerStart)fail("Nested chunk count or extent mismatch");
   c.compressedBytes+=compressed;c.uncompressedBytes+=uncompressed;if(!Number.isSafeInteger(c.compressedBytes)||!Number.isSafeInteger(c.uncompressedBytes))fail("Column byte count overflow");if(!c.codecs.includes(m.codec))c.codecs.push(m.codec);
   if(!P.CODECS.has(m.codec))c.reason="Codec not supported: "+m.codec;
   if(!m.encodings?.every(e=>P.ENCODINGS.has(e)))c.reason="Encoding not supported";
   if(values>LIMIT.cells||n>LIMIT.groupRows||compressed>LIMIT.groupBytes||uncompressed>LIMIT.groupBytes)c.reason="Nested column chunk exceeds safety bounds";
  }
  for(const k of byPath.keys())if(!found.has(k))fail("Qualified leaf missing from row group");
 }
 return {...initial,columns};
}
function normalizeSelection(info,names){
 if(!Array.isArray(names)||!names.length||names.length>LIMIT.fields||new Set(names).size!==names.length)fail("Select 1–4,096 distinct top-level supported columns");
 const map=new Map(info.columns.map(c=>[c.name,c])),fields=names.map(n=>{const c=map.get(n);if(!c?.schema||c.reason)fail("Selected column not supported: "+n+"; "+(c?.reason||"Unknown column"));return c});
 if(fields.reduce((n,c)=>n+c.leafCount,0)>LIMIT.fields)fail("Select no more than 4,096 physical leaves");
 if(enc.encode(JSON.stringify(fields)).length>256*1024)fail("Selected hierarchy schema exceeds 256 KiB Receipt configuration limit");
 const wanted=new Set(names);
 for(const g of info.metadata.row_groups){let compressed=0,uncompressed=0,values=0;const n=integer(g.num_rows,"row group rows");if(n>LIMIT.groupRows||n*names.length>LIMIT.cells)fail("Selected nested row group exceeds row/cell budget");
  for(const c of g.columns){const m=c.meta_data;if(wanted.has(m.path_in_schema[0])){compressed+=integer(m.total_compressed_size,"chunk bytes");uncompressed+=integer(m.total_uncompressed_size,"chunk bytes");values+=integer(m.num_values,"leaf value count")}}
  if(compressed>LIMIT.groupBytes||uncompressed>LIMIT.groupBytes||values>LIMIT.cells)fail("Selected nested row group exceeds 128 MiB compressed/uncompressed or 2,000,000 leaf-level values");
 }
 return fields;
}
function schemaTree(v,d,budget){
 if(++budget.nodes>H.LIMIT.recordNodes)fail("Decoded hierarchy record exceeds node bound");const schema=encodePath(d.path);
 if(v===null){if(!d.nullable)fail("NULL in required Parquet field "+schema);return {kind:"null",value:null,schema}}
 if(v===undefined)fail("Decoded nested value absent (not NULL): "+schema);
 if(d.kind==="object"){
  if(typeof v!=="object"||Array.isArray(v)||ArrayBuffer.isView(v))fail("Expected decoded struct: "+schema);
  if(Object.keys(v).length!==d.children.length)fail("Decoded struct width differs from selected schema");
  return {kind:"object",schema,children:d.children.map(c=>{if(!Object.hasOwn(v,c.name))fail("Missing decoded struct member");return [c.name,schemaTree(v[c.name],c,budget)]})}
 }
 if(d.kind==="map"){if(!Array.isArray(v))fail("Expected ordered decoded MAP entries: "+schema);return {kind:"map",schema,children:v.map(entry=>{if(!Array.isArray(entry)||entry.length!==2)fail("Malformed map entry");if(++budget.nodes>H.LIMIT.recordNodes)fail("Map entry node limit");return {kind:"object",schema:encodePath(d.entryPath),children:[["key",schemaTree(entry[0],d.key,budget)],["value",schemaTree(entry[1],d.value,budget)]]}})}}
 if(d.kind==="array"){if(!Array.isArray(v))fail("Expected decoded LIST: "+schema);return {kind:"array",schema,children:v.map(x=>schemaTree(x,d.item,budget))}}
 // TEXT kind has explicit node type; a literal reserved marker is not a null, and NUL text is escaped by H.
 if(d.kind==="string"){if(typeof v!=="string")fail("Expected decoded UTF-8 text");return {kind:"string",schema,value:v}}
 return {kind:d.kind,schema,value:P.value(v,d)};
}
function signature(info){return JSON.stringify({rows:info.rows,rowGroups:info.rowGroups,footerBytes:info.footerBytes,inputBytes:info.inputBytes,columns:info.columns})}
async function transcode(file,{parquetColumns,expectedInspection,write,createHasher,signal,progress=()=>{},onRows=()=>{},observe}){
 const info=await inspect(file,{signal,observe}),fields=normalizeSelection(info,parquetColumns);if(expectedInspection&&expectedInspection!==signature(info))fail("Parquet hierarchy metadata changed since inspection");
 const source=await createHasher();source.reset();const out=await H.writer(createHasher,write,signal);
 for(let o=0;o<file.size;o+=H.LIMIT.chunk){abort(signal);const b=new Uint8Array(await file.slice(o,o+H.LIMIT.chunk).arrayBuffer());source.update(b);progress(Math.min(file.size,o+b.length),file.size)}
 const f=P.buffer(file,signal,observe);let rows=0;
 for(const group of info.metadata.row_groups){abort(signal);const n=integer(group.num_rows,"group rows");if(!n)continue;let decoded;
  await V.parquetRead({file:f,metadata:info.metadata,columns:parquetColumns,rowStart:rows,rowEnd:rows+n,rowFormat:"array",utf8:false,geoparquet:false,useOffsetIndex:false,parsers:P.parsers,compressors:P.compressors,onComplete:r=>decoded=r});
  if(!Array.isArray(decoded)||decoded.length!==n)fail("Decoded nested row-group count mismatch");
  for(const r of decoded){abort(signal);if(!Array.isArray(r)||r.length!==fields.length)fail("Decoded hierarchy width mismatch");const budget={nodes:1},tree={kind:"object",children:fields.map((c,i)=>[c.name,schemaTree(r[i],c.schema,budget)])};rows++;H.emitTree(tree,H.child(null,rows,"ROOT"),out.emit);await out.flush(false)}
  await out.flush();onRows(rows,info.rows);await new Promise(resolve=>setTimeout(resolve,0));
 }
 if(rows!==info.rows)fail("Parquet source row count mismatch");await out.flush();abort(signal);
 return {...out.finish(),sourceRecords:rows,sourceSha256:source.finish(),rowGroups:info.rowGroups,representation:H.representation("parquet",{selectedSchema:fields,codecScope:Array.from(P.CODECS),temporal:"exact raw integer counts; declared units and UTC adjustment retained",decimal:"exact fixed-scale",float:"round-trip text; NaN payload not preserved",binary:"0x lowercase hex",projection:"explicit selected top-level fields in source schema order; canonical LIST and MAP, unannotated STRUCT; no legacy repeated structures"})};
}
return {inspect,normalizeSelection,signature,transcode,descriptor,schemaTree,LIMIT};
});
