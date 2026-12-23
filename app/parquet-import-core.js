/* DS-IMPORT Build 59, local bounded Parquet projection to ordinary CSV. */
(function(root,factory){"use strict";const vendor=typeof module!=="undefined"&&module.exports?require("./parquet-vendor.js"):root.DS59ParquetVendor,api=factory(vendor);if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.DS59Parquet=api;})(globalThis,(V)=>{
"use strict";
const LIMIT={footer:16*1024*1024,read:128*1024*1024,groupBytes:128*1024*1024,groupRows:1000000,cells:2000000,fields:4096,schema:32768,groups:32768,depth:64,field:1024*1024,record:16*1024*1024,chunk:256*1024,batch:1024*1024};
const CODECS=new Set(["UNCOMPRESSED","SNAPPY","GZIP","ZSTD"]),ENCODINGS=new Set(["PLAIN","PLAIN_DICTIONARY","RLE","BIT_PACKED","DELTA_BINARY_PACKED","DELTA_LENGTH_BYTE_ARRAY","DELTA_BYTE_ARRAY","RLE_DICTIONARY","BYTE_STREAM_SPLIT"]);
const NULL="__DS_NULL__",enc=new TextEncoder(),fatal=new TextDecoder("utf-8",{fatal:true,ignoreBOM:true});
const fail=s=>{throw Error(s)},abort=signal=>{if(signal?.aborted)throw new DOMException("Conversion cancelled","AbortError")};
const integer=(n,label)=>{if(typeof n!=="bigint"&&typeof n!=="number")fail("Missing "+label);const v=Number(n);if(!Number.isSafeInteger(v)||v<0)fail("Invalid or unsafe "+label);return v};
const magic=b=>b.length===4&&b[0]===80&&b[1]===65&&b[2]===82&&b[3]===49;
const parsers={stringFromBytes:b=>b===undefined?undefined:fatal.decode(b),dateFromDays:v=>v,timestampFromMilliseconds:v=>v,timestampFromMicroseconds:v=>v,timestampFromNanoseconds:v=>v};
const compressors={GZIP:(input,length)=>V.gunzip(input,new Uint8Array(length)),ZSTD:(input,length)=>V.decompress(input,new Uint8Array(length))};
function buffer(file,signal,observe){return {byteLength:file.size,async slice(start,end){abort(signal);if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||end<start||end>file.size||end-start>LIMIT.read)fail("Parquet byte range exceeds safety bounds");observe?.(start,end);const bytes=await file.slice(start,end).arrayBuffer();if(bytes.byteLength!==end-start)fail("Incomplete Parquet read");return bytes}}}
function kind(e){
 const p=e.type,l=e.logical_type?.type,c=e.converted_type;
 if(!["OPTIONAL","REQUIRED"].includes(e.repetition_type))return {reason:"Repeated values require future vector qualification"};
 if(!p||e.num_children)return {reason:"Nested struct/list/map projection planned"};
 if(p==="INT96")return {reason:"Legacy INT96 timestamp representation not qualified"};
 if(l==="DECIMAL"||c==="DECIMAL"){const scale=e.scale??e.logical_type?.scale??0,precision=e.precision??e.logical_type?.precision;if(!["INT32","INT64","BYTE_ARRAY","FIXED_LEN_BYTE_ARRAY"].includes(p)||!Number.isInteger(scale)||scale<0||!Number.isInteger(precision)||precision<1||precision>1000||scale>precision)return {reason:"Unsupported decimal schema"};return {kind:"decimal",scale,precision}}
 if(l==="STRING"||c==="UTF8"){if(p!=="BYTE_ARRAY")return{reason:"Invalid UTF-8 physical type"};return {kind:"string"}}
 if(l==="INTEGER"||/^(U?INT)_(8|16|32|64)$/.test(c||"")){if(!["INT32","INT64"].includes(p))return {reason:"Invalid integer physical type"};return {kind:"integer"}}
 if(l==="DATE"||c==="DATE"){return p==="INT32"?{kind:"integer",unit:"days since 1970-01-01"}:{reason:"Invalid DATE storage"}}
 if(l==="TIMESTAMP"||["TIMESTAMP_MILLIS","TIMESTAMP_MICROS"].includes(c)){return p==="INT64"?{kind:"integer",unit:e.logical_type?.unit??c.slice(10),adjustedToUTC:e.logical_type?.isAdjustedToUTC??true}:{reason:"Invalid timestamp storage"}}
 if(l==="TIME"||["TIME_MILLIS","TIME_MICROS"].includes(c)){return ["INT32","INT64"].includes(p)?{kind:"integer",unit:e.logical_type?.unit??c.slice(5),adjustedToUTC:e.logical_type?.isAdjustedToUTC??true}:{reason:"Invalid time storage"}}
 if(l||c)return {reason:"Logical annotation not yet qualified"};
 if(p==="BOOLEAN")return {kind:"boolean"};
 if(["INT32","INT64"].includes(p))return {kind:"integer"};
 if(["FLOAT","DOUBLE"].includes(p))return {kind:"float"};
 if(["BYTE_ARRAY","FIXED_LEN_BYTE_ARRAY"].includes(p))return {kind:"binary"};
 return {reason:"Physical type not qualified"};
}
function verifyTree(schema){
 if(!Array.isArray(schema)||!schema.length||schema.length>LIMIT.schema)fail("Parquet schema exceeds 32,768-element limit");
 const pending=[1];for(const e of schema){while(pending.length&&pending.at(-1)===0)pending.pop();if(!pending.length)fail("Invalid trailing schema element");pending[pending.length-1]--;const n=e.num_children??0;if(!Number.isSafeInteger(n)||n<0||n>LIMIT.schema)fail("Invalid schema child count");if(n){pending.push(n);if(pending.length>LIMIT.depth)fail("Parquet schema depth exceeds limit")}}if(pending.some(x=>x))fail("Incomplete Parquet schema");
}
async function inspect(file,{signal,observe}={}){
 if(!V||file.size<12||!Number.isSafeInteger(file.size))fail("Invalid Parquet file or decoder unavailable");
 const f=buffer(file,signal,observe),first=new Uint8Array(await f.slice(0,4)),tail=new Uint8Array(await f.slice(file.size-8,file.size));if(!magic(first)||!magic(tail.subarray(4)))fail("Invalid Parquet PAR1 magic; encryption or unsupported format");
 const footer=new DataView(tail.buffer).getUint32(0,true);if(footer<1||footer>LIMIT.footer||footer>file.size-12)fail("Parquet footer exceeds 16 MiB safety limit or file extent");
 const footerStart=file.size-footer-8;
 const metadata=await V.parquetMetadataAsync(f,{initialFetchSize:Math.min(footer+8,file.size),parsers,geoparquet:false});verifyTree(metadata.schema);const tree=V.parquetSchema(metadata),rows=integer(metadata.num_rows,"row count");
 if(!Array.isArray(metadata.row_groups)||metadata.row_groups.length>LIMIT.groups)fail("Parquet row group count exceeds limit");
 const names=new Set(),columns=tree.children.map(t=>{
  const e=t.element,name=e.name;
  if(typeof name!=="string"||!name.trim()||name.length>512||/[\x00-\x1f]/.test(name)||names.has(name)||name.includes("\ufffd"))fail("Invalid, nonunique or unsupported Parquet column name");names.add(name);
  return {name,physical:e.type??"GROUP",logical:e.logical_type??null,converted:e.converted_type??null,nullable:e.repetition_type==="OPTIONAL",...kind(e),codecs:[],compressedBytes:0,uncompressedBytes:0};
 });
 const byName=new Map(columns.map(c=>[c.name,c]));let totalRows=0;
 for(const group of metadata.row_groups){const n=integer(group.num_rows,"row group rows");totalRows+=n;if(!Number.isSafeInteger(totalRows))fail("Row count overflow");const chunks=new Set();
  for(const chunk of group.columns){const m=chunk.meta_data;if(!m||chunk.file_path||chunk.crypto_metadata||chunk.encrypted_column_metadata)fail("External or encrypted Parquet chunks are unsupported");const name=m.path_in_schema?.[0],c=byName.get(name);if(!c)fail("Unknown Parquet column chunk");
   if(!c.kind)continue;
   if(m.path_in_schema.length!==1||m.type!==c.physical||chunks.has(name))fail("Parquet schema/chunk mismatch");chunks.add(name);
   if(integer(m.num_values,"column values")!==n)fail("Column value count differs from group row count");
   const compressed=integer(m.total_compressed_size,"compressed chunk size"),uncompressed=integer(m.total_uncompressed_size,"uncompressed chunk size"),start=integer(m.dictionary_page_offset||m.data_page_offset,"chunk offset");if(start<4||start+compressed>footerStart)fail("Parquet column chunk outside data extent");
   c.compressedBytes+=compressed;c.uncompressedBytes+=uncompressed;if(!Number.isSafeInteger(c.compressedBytes)||!Number.isSafeInteger(c.uncompressedBytes))fail("Column byte count overflow");
   if(!c.codecs.includes(m.codec))c.codecs.push(m.codec);
   if(!CODECS.has(m.codec))c.reason="Codec not supported: "+m.codec;
   if(!m.encodings?.every(e=>ENCODINGS.has(e)))c.reason="Encoding not supported";
   if(compressed>LIMIT.groupBytes||uncompressed>LIMIT.groupBytes||n>LIMIT.groupRows)c.reason="Single selected row group exceeds safety bounds";
  }
  for(const c of columns)if(c.kind&&!chunks.has(c.name))fail("Selected-capable column missing from row group");
 }
 if(totalRows!==rows)fail("Parquet row count disagrees with row groups");
 return {metadata,columns,rows,rowGroups:metadata.row_groups.length,inputBytes:file.size,footerBytes:footer,footerStart};
}
function normalizeSelection(info,names){
 if(!Array.isArray(names)||!names.length||names.length>LIMIT.fields||new Set(names).size!==names.length)fail("Select 1–4,096 distinct supported columns");
 const map=new Map(info.columns.map(c=>[c.name,c])),fields=names.map(name=>{const c=map.get(name);if(!c||c.reason||!c.kind)fail("Selected column is not supported: "+name+(c?.reason?"; "+c.reason:""));return c});
 const wanted=new Set(names);
 for(const g of info.metadata.row_groups){let compressed=0,decoded=0;const n=integer(g.num_rows,"row group rows");if(n*names.length>LIMIT.cells)fail("Selected row group exceeds 2,000,000 cells; narrow the selection");
  for(const c of g.columns){const m=c.meta_data;if(wanted.has(m.path_in_schema[0])){compressed+=integer(m.total_compressed_size,"chunk bytes");decoded+=integer(m.total_uncompressed_size,"chunk bytes")}}
  if(compressed>LIMIT.groupBytes||decoded>LIMIT.groupBytes)fail("Selected row group exceeds 128 MiB compressed or uncompressed bytes; narrow the selection");
 }
 return fields;
}
function value(v,c){
 if(v===null)return NULL;
 if(v===undefined)fail("Decoded Parquet value missing (not an explicit null)");
 let s;
 if(c.kind==="string"){if(typeof v!=="string")fail("Expected UTF-8 string");s=v;if(s===NULL)fail("Literal string collides with reserved Parquet null marker")}
 else if(c.kind==="boolean"){if(typeof v!=="boolean")fail("Expected Boolean");s=v?"true":"false"}
 else if(c.kind==="integer"){if(typeof v!=="bigint"&&!(typeof v==="number"&&Number.isSafeInteger(v)))fail("Integer precision mismatch");s=String(v)}
 else if(c.kind==="decimal"){if(typeof v!=="string"||!/^[-]?\d+(\.\d+)?$/.test(v)||v.replace(/[-.]/g,"").replace(/^0+/,"").length>c.precision||(v.split(".")[1]||"").length!==c.scale)fail("Decimal precision/scale mismatch");s=v}
 else if(c.kind==="float"){if(typeof v!=="number")fail("Expected floating-point number");s=Object.is(v,-0)?"-0":Number.isNaN(v)?"NaN":v===Infinity?"Infinity":v===-Infinity?"-Infinity":String(v)}
 else if(c.kind==="binary"){if(!(v instanceof Uint8Array)||v.length*2+2>LIMIT.field)fail("Binary field exceeds bound or invalid type");s="0x";for(let i=0;i<v.length;i++)s+=v[i].toString(16).padStart(2,"0")}
 else fail("Unknown selected Parquet type");
 if(s.length>LIMIT.field||s.includes("\0"))fail("Parquet output field exceeds 1 Mi UTF-16 units or contains NUL");return s;
}
const csvField=s=>s===""||/[",\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;
function row(values){let length=0;const quoted=values.map(s=>{const q=csvField(s);length+=q.length+1;if(length>LIMIT.record)fail("CSV output row exceeds 16 Mi UTF-16 units");return q});return enc.encode(quoted.join(",")+"\n")}
async function transcode(file,{parquetColumns,expectedInspection,write,createHasher,signal,progress=()=>{},onRows=()=>{},observe}){
 const info=await inspect(file,{signal,observe}),selected=normalizeSelection(info,parquetColumns);
 if(expectedInspection&&expectedInspection!==signature(info))fail("Parquet schema/row-group metadata changed since inspection; inspect again");
 const source=await createHasher(),output=await createHasher();source.reset();output.reset();
 // The decoder projects only requested columns, but governance intentionally hashes all source bytes.
 for(let o=0;o<file.size;o+=LIMIT.chunk){abort(signal);const b=new Uint8Array(await file.slice(o,o+LIMIT.chunk).arrayBuffer());source.update(b);progress(Math.min(file.size,o+b.length),file.size)}
 let bytes=0,rows=0,parts=[],partBytes=0;
 async function flush(){if(!partBytes)return;abort(signal);const b=new Uint8Array(partBytes);let p=0;for(const x of parts){b.set(x,p);p+=x.length}for(let j=0;j<b.length;j+=LIMIT.chunk)output.update(b.subarray(j,j+LIMIT.chunk));await write(b);bytes+=b.length;parts=[];partBytes=0}
 async function append(v){const b=row(v);parts.push(b);partBytes+=b.length;if(partBytes>=LIMIT.batch)await flush()}
 await append(parquetColumns);
 const f=buffer(file,signal,observe);
 for(const group of info.metadata.row_groups){abort(signal);const n=integer(group.num_rows,"group rows");if(!n)continue;let decoded;
  await V.parquetRead({file:f,metadata:info.metadata,columns:parquetColumns,rowStart:rows,rowEnd:rows+n,rowFormat:"array",utf8:false,geoparquet:false,useOffsetIndex:false,parsers,compressors,onComplete:r=>{decoded=r}});
  if(!Array.isArray(decoded)||decoded.length!==n)fail("Decoded row group count mismatch");
  for(const r of decoded){abort(signal);if(!Array.isArray(r)||r.length!==selected.length)fail("Parquet projection width mismatch");await append(r.map((v,i)=>value(v,selected[i])));rows++}
  await flush();onRows(rows,info.rows);await new Promise(resolve=>setTimeout(resolve,0));
 }
 if(rows!==info.rows)fail("Parquet output row count mismatch");await flush();abort(signal);
 return {sourceRecords:rows,rows,columns:selected.length,sourceSha256:source.finish(),outputSha256:output.finish(),outputBytes:bytes,representation:{version:"DS-parquet-flat-v1",nullMarker:NULL,emptyString:"empty CSV cell",binary:"lowercase hex with 0x prefix",integer:"exact base-10 integer",decimal:"exact fixed scale decimal",float:"round-trip numeric text, NaN/Infinity/-Infinity/-0 explicit; NaN payload not preserved",temporal:"exact raw signed epoch/time counts; units and UTC adjustment recorded",fields:selected},rowGroups:info.rowGroups};
}
function signature(info){return JSON.stringify({rows:info.rows,rowGroups:info.rowGroups,footerBytes:info.footerBytes,inputBytes:info.inputBytes,columns:info.columns})}
return {inspect,normalizeSelection,transcode,signature,value,LIMIT,CODECS,ENCODINGS,NULL,integer,kind,buffer,parsers,compressors};
});
