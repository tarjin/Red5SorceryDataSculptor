#!/usr/bin/env python3
"""Reproducibly bundle pinned MIT sources; deliberate DS guards applied at bundle time."""
from pathlib import Path
import re,json,subprocess
base=Path(__file__).resolve().parent
v=base/'vendor'
modules={}
active=set()
def module(file):
 file=file.resolve(); name=str(file.relative_to(v))
 if name in modules:return name
 if name in active:raise ValueError('module dependency cycle: '+name)
 active.add(name)
 src=file.read_text()
 if file.suffix=='.ts':
  src=subprocess.check_output(['node','-e','const fs=require("fs"),m=require("node:module");process.stdout.write(m.stripTypeScriptTypes(fs.readFileSync(process.argv[1],"utf8"),{mode:"strip"}))',str(file)],text=True)
 # Fail safely on extreme metadata and page declarations; keep original vendored files immutable.
 if name=='hyparquet/src/thrift.js':
  src=src.replace('  const value = {}\n  let fid', '  reader.dsDepth=(reader.dsDepth||0)+1; if(reader.dsDepth>64)throw Error("Parquet thrift nesting limit");\n  const value = {}\n  let fid')
  src=src.replace('  return value\n}', '  reader.dsDepth--; return value\n}',1)
  src=src.replace('    const values = new Array(listSize)','    if(listSize<0||listSize>1000000||listSize>reader.view.byteLength-reader.offset)throw Error("Parquet thrift list limit");\n    const values = new Array(listSize)')
  src=src.replace('    if (reader.offset + stringLength >','    if (stringLength<0||reader.offset + stringLength >')
  src=src.replace('    shift += 7','    shift += 7; if(shift>63)throw Error("Parquet varint limit")')
 if name=='hyparquet/src/datapage.js':
  src=src.replace('  /** @type {Uint8Array} */\n  let page','  if(!Number.isSafeInteger(uncompressed_page_size)||uncompressed_page_size<0||uncompressed_page_size>32*1024*1024)throw Error("Parquet page exceeds 32 MiB safety limit");\n  /** @type {Uint8Array} */\n  let page')
 if name=='hyparquet/src/column.js':
  src=src.replace('  // read compressed_page_size bytes','  for(const n of [header.compressed_page_size,header.uncompressed_page_size])if(!Number.isSafeInteger(n)||n<0||n>32*1024*1024)throw Error("Parquet page size safety limit");\n  for(const h of [header.data_page_header,header.data_page_header_v2,header.dictionary_page_header])if(h&&(!Number.isSafeInteger(h.num_values)||h.num_values<0||h.num_values>1000000))throw Error("Parquet page value count limit");\n  // read compressed_page_size bytes')
 if name=='hyparquet/src/assemble.js':
  # Keep literal struct names (including __proto__) and detect exhausted nested levels.
  old="const struct = {}"
  assert old in src
  src=src.replace(old,"const struct = Object.create(null)")
  # DS hierarchical MAP preserves ordered typed key/value entries, without JS property coercion.
  src=src.replace("const map = {}", "const map = []").replace("map[name] = value()", "map.push([name, value()]); if(map.length>2000000)throw Error('Parquet map exceeds node safety limit')")
  src=src.replace("  const read = reader(schema, 0, 0, { columns, parsers, leaves, schemaPath })","  const read = reader(schema, 0, 0, { columns, parsers, leaves, schemaPath })")
  src=src.replace("  const [first] = leaves\n\n  if (repetition_type === 'REPEATED')", "  const [first] = leaves\n  if(!first)throw Error('Parquet missing nested leaf')\n\n  if (repetition_type === 'REPEATED')")
  src=src.replace("      const list = new Array(length)","      if(length>2000000)throw Error('Parquet list exceeds node safety limit')\n      const list = new Array(length)")
 if name=='hyparquet/src/metadata.js':
  # No predicate or statistics evaluation in DS ingestion. Raw binary min/max may not be UTF-8.
  old="statistics: convertStats(column.field_3.field_12, columnSchema[columnIndex], allParsers),"
  assert old in src
  src=src.replace(old,"statistics: undefined, // DS does not interpret data statistics for conversion")
 if name=='hyparquet/src/convert.js':
  a=src.index("    const scale = decimalScale(element)"); b=src.index("    return arr",a)
  src=src[:a]+'''    const scale = decimalScale(element)
    if(!Number.isInteger(scale)||scale<0||scale>1000)throw Error("Parquet decimal scale safety limit")
    const arr = new Array(data.length)
    for(let i=0;i<arr.length;i++){
      const v=data[i];let n;
      if(v instanceof Uint8Array){if(!v.length||v.length>512)throw Error("Parquet decimal byte width safety limit");n=0n;for(const byte of v)n=(n<<8n)|BigInt(byte);if(v[0]&128)n-=1n<<BigInt(v.length*8)}
      else n=BigInt(v)
      const sign=n<0n?"-":"";let digits=(n<0n?-n:n).toString().padStart(scale+1,"0");
      arr[i]=sign+(scale?digits.slice(0,-scale)+"."+digits.slice(-scale):digits);
    }
'''+src[b:]
  # metadata stats may be lossy but not utilized; actual values use exact decimal conversion above.
  src=src.replace('for (let i = 0; i < arr.length; i++) arr[i] = data[i]','for (let i = 0; i < arr.length; i++) arr[i] = BigInt.asUintN(64, data[i])')
 if name=='hyparquet-compressors/src/gzip.js':
  src=src.replace('    if (!output && length > out.length) {','    if(output&&length>out.length)throw Error("Gzip exceeds declared page size");\n    if (!output && length > out.length) {').replace('  return out\n}', '  if(outputIndex!==out.length)throw Error("Gzip page size mismatch");\n  return out\n}')
 if name=='fzstd/src/index.ts':
  src=src.replace('    if (ws > 2145386496) err(1);','    if(ws>32*1024*1024||fss>32*1024*1024)throw Error("Zstd frame exceeds page safety limit");\n    if(di)throw Error("Zstd external dictionary unsupported");\n    if (ws > 2145386496) err(1);')
  src=src.replace('    if (typeof st == \'object\') {','    if (typeof st == \'object\') {\n      if(!nb && (st.u && st.u!==buf.length || bufs.length))throw Error("Zstd frame size or count mismatch");',1)
  src=src.replace('      bt = st.b + (st.c * 4);','      if(!nb&&st.y!==buf.length)throw Error("Zstd page size mismatch");\n      bt = st.b + (st.c * 4);',1)
 # Named imports, all reachable modules have a DAG; transform only explicit ESM syntax.
 def imp(m):
  names=m.group(1);dep=module(file.parent/m.group(2))
  return 'const {'+re.sub(r'\b(\w+)\s+as\s+(\w+)\b',r'\1:\2',names)+'}=require('+json.dumps(dep)+');'
 src=re.sub(r'^import\s+\{\s*([^}]+)\s*\}\s+from\s+[\'"]([^\'"]+)[\'"]\s*;?\s*$',imp,src,flags=re.M)
 exports=[]
 def exp(m):
  exports.append((m.group(2),m.group(2)));return m.group(1)+' '+m.group(2)
 src=re.sub(r'^export\s+((?:async )?function|const|class|let|var)\s+(\w+)',exp,src,flags=re.M)
 def exp_list(m):
  for item in m.group(1).split(','):
   parts=item.strip().split(' as ');exports.append((parts[-1],parts[0]))
  return ''
 src=re.sub(r'^export\s+\{([^}]+)\}\s*;?\s*$',exp_list,src,flags=re.M)
 if re.search(r'^(?:import|export)\s',src,re.M):raise ValueError('Unexpected ESM syntax '+name)
 modules[name]=src+'\nreturn {'+','.join(a+':'+b for a,b in exports)+'};'
 active.remove(name);return name
entries=[module(v/'hyparquet/src/metadata.js'),module(v/'hyparquet/src/read.js'),module(v/'hyparquet-compressors/src/gzip.js'),module(v/'fzstd/src/index.ts')]
code='/* DS Build 59 pinned Hyparquet 1.35.3, gzip 1.1.5 and fzstd 0.1.1; MIT licenses in vendor/. Generated with DS safety and exact-decimal patches. */\n(function(root){ "use strict"; const factories={\n'+',\n'.join(json.dumps(k)+':function(require){\n'+s+'\n}' for k,s in modules.items())+'\n};const cache={};function require(n){if(!Object.hasOwn(cache,n))cache[n]=factories[n](require);return cache[n]}\nconst api=Object.assign({},'+','.join('require('+json.dumps(n)+')' for n in entries)+');if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.DS59ParquetVendor=api;})(globalThis);\n'
(base/'parquet-vendor.js').write_text(code)
