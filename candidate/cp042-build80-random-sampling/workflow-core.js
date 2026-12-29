/* DS-WORKFLOW: deliberately non-Turing-complete, no eval, no network or paths. */
// Build 75: an ordered chain is only used for 3–32 operands. Historical
// binary and unary models/serialized forms remain byte-compatible.
const ds75Operators=Object.freeze(["AND","OR","AND_NOT","XOR"]);
function ds75Chain(p){
  if(p.chain===undefined)return null;
  const c=p.chain;
  if(p.mode!=="COMBINE"||!c||Object.keys(c).length!==2||
     !Array.isArray(c.masks)||!Array.isArray(c.operators)||
     c.masks.length<3||c.masks.length>32||c.operators.length!==c.masks.length-1||
     c.masks.some(m=>typeof m!=="string"||!m.trim()||[...m].length>1024)||
     c.operators.some(o=>!ds75Operators.includes(o))||
     c.masks[0]!==p.column||c.masks[1]!==p.other||c.operators[0]!==p.op)
    throw Error("Combine Filter Masks requires an ordered chain of 3–32 compatible masks and binary operators");
  return c;
}
function ds75ResolveChain(p,fn){const c=ds75Chain(p);return c?{masks:c.masks.map(fn),operators:c.operators.slice()}:undefined;}
function ds75Expression(c,quote,display=false){let result=quote(c.masks[0]);for(let i=0;i<c.operators.length;i++)result="("+result+" "+(display?c.operators[i].replaceAll("_"," "):c.operators[i])+" "+quote(c.masks[i+1])+")";return result;}
function ds78CsvMask(expression){if(expression!==null&&(!Array.isArray(expression)||expression.length!==2||expression[0]!=="MASK"||typeof expression[1]!=="string"))throw Error("Build CSV accepts one existing mask; combine conditions first with Combine Filter Masks.");return expression;}
const DS80_SAMPLE_POLICY="DS_SAMPLE_V1", DS80_SAMPLE_MAX=0x3fffffff;
function ds80SampleConfig(p,n){
 const size=typeof p.sampleSize==="string"&&/^[1-9][0-9]*$/.test(p.sampleSize)?Number(p.sampleSize):p.sampleSize;
 if(typeof size!=="number"||!Number.isSafeInteger(size)||size<1||size>DS80_SAMPLE_MAX)throw Error("Sample Size must be a positive whole number within the supported sampling limit.");
 if(typeof p.seed!=="string"||!p.seed.trim()||/[\u0000-\u001f\u007f-\u009f\uD800-\uDFFF]/u.test(p.seed)||new TextEncoder().encode(p.seed).length>256)throw Error("Enter a Random Seed (1–256 UTF-8 bytes, nonblank, no control characters).");
 if(p.samplePolicy!==DS80_SAMPLE_POLICY)throw Error("Unsupported random sampling algorithm version.");
 if(n!==undefined&&(BigInt(size)>BigInt(n)||BigInt(n)>BigInt(DS80_SAMPLE_MAX)))throw Error("Sample Size must not exceed the available Store rows; population must fit the sampling vector limit.");
 return {sampleSize:size,seed:p.seed,samplePolicy:DS80_SAMPLE_POLICY};
}
function ds30Core() {
  "use strict";
  const LIMIT = 1024 * 1024, NAME_LIMIT = 120;
  const key = s => s.normalize("NFC").toLocaleLowerCase("en-US");
  const quote = s => "'" + s.replaceAll("'", "''") + "'";
  function name(s) {
    if (typeof s !== "string" || !s.trim() || s !== s.trim() || s.length > NAME_LIMIT || /[\u0000-\u001f\u007f]/u.test(s)) throw Error("Invalid name (1–120 characters, no surrounding whitespace or controls)");
    return s;
  }
  function alias(s) {
    if(typeof s!=="string" || !s.length || [...s].length>1024 || /[\u0000-\u001f\u007f-\u009f\uD800-\uDFFF]/u.test(s)) throw Error("Invalid alias: expected 1–1024 Unicode scalar values without controls");
    return s;
  }
  function filename(s) {
    alias(s);
    if (/[\\/:*?"<>|]/u.test(s) || s.endsWith(".") || !/\.csv$/i.test(s) || /^(?:__DS__|CP023_EXPERIMENT_)/i.test(s)) throw Error("Expected an ordinary local CSV filename, not a path or governed file: " + s);
    return s;
  }
  function tokenize(input) {
    if (typeof input !== "string" || input.length > LIMIT) throw Error("Workflow exceeds the 1 MiB limit");
    const tokens = []; let i = input.charCodeAt(0) === 0xfeff ? 1 : 0, line = 1, col = 1;
    function take() { const c = input[i++]; if(c === "\n") {line++; col=1;} else col++; return c; }
    function error(msg) { throw Error("Line " + line + ", column " + col + ": " + msg); }
    while (i < input.length) {
      const c = input[i], at = {line, col};
      if (/\s/u.test(c)) { take(); continue; }
      if (c === "{") {
        take(); let value = "";
        let closed=false;
        while (i < input.length) {
          const x=take();
          if (x!=="}") value+=x;
          else if(input[i]==="}") {take();value+="}";}
          else {closed=true;break;}
        }
        if(!closed) error("Unclosed comment");
        tokens.push({type:"comment", value, ...at}); continue;
      }
      if (c === "'") {
        take(); let value = "", closed = false;
        while (i < input.length) {
          const x = take();
          if (x !== "'") { if (x === "\n" || x === "\r") error("Multiline quoted text"); value += x; }
          else if (input[i] === "'") { take(); value += "'"; }
          else { closed = true; break; }
        }
        if (!closed) error("Unclosed quoted text");
        tokens.push({type:"string", value, ...at}); continue;
      }
      if ([";","(",")"].includes(c)) {take(); tokens.push({type:c, value:c, ...at}); continue;}
      if (/[A-Za-z0-9_]/.test(c)) {
        let value = ""; while (i < input.length && /[A-Za-z0-9_]/.test(input[i])) value += take();
        tokens.push({type:/^[0-9]+$/.test(value)?"number":"word", value:value.toUpperCase(), ...at}); continue;
      }
      error("Unexpected character " + JSON.stringify(c));
    }
    tokens.push({type:"eof", value:"",line,col}); return tokens;
  }
  function parse(text) {
    const ts = tokenize(text); let i = 0;
    function raw() {return ts[i];}
    function comments() {const a=[]; while(raw().type==="comment") a.push(ts[i++].value); return a;}
    function peek() {comments();return raw();}
    function fail(msg,t=raw()) {throw Error("Line "+t.line+", column "+t.col+": "+msg);}
    function expect(v) {const t=peek(); if(t.value!==v||!(t.type==="word"||[";","(",")"].includes(t.type))) fail("Expected "+v,t); i++; return t;}
    function str(validate=name) {const t=peek(); if(t.type!=="string") fail("Expected single-quoted text",t); i++; return validate(t.value);}
    function is(v) {return peek().value===v&&peek().type==="word";}
    function calls() {const a=[];expect("BEGIN");while(is("EXECUTE")||is("CALL")) {expect(is("EXECUTE")?"EXECUTE":"CALL");a.push(str());expect(";");}expect("END");expect(";");if(!a.length) fail("Empty EXECUTE block");return a;}
    function steps(notes) {
      expect("BEGIN");
      if(is("SPLIT")||is("COMBINE")){
        const verb=is("SPLIT")?"SPLIT":"COMBINE";expect(verb);expect("CSV");expect("FILES");expect("CONFIGURATION");
        let payload=str(x=>x);while(peek().type==="string")payload+=str(x=>x);
        const util=typeof ds42CsvCore==="function"?ds42CsvCore():require("../cp042-build46-work-order-navigation/csv-files-core.js");
        const utility=util.cfg(JSON.parse(payload));if(utility.mode.toUpperCase()!==verb)fail("Utility verb/configuration mismatch");expect(";");expect("END");expect(";");
        return {utility,...(utility.mode==="split"?{source:utility.source}:{}),notes};
      }
      if(is("USE")){
        expect("USE");expect("STORE");const store=str(alias);if(!store.trim()||/^__DS__/i.test(store))fail("Invalid logical Store alias");expect(";");
        if(is("CALCULATE")){expect("CALCULATE");expect("COLUMN");expect("CONFIGURATION");let payload=str(x=>x);while(peek().type==="string")payload+=str(x=>x);const c=JSON.parse(payload),core=typeof ds38ShapeCore==="function"?ds61ExtendShape(ds38ShapeCore()):require("./vector-core.js").extend(require("./shape-core.js"));if(!c||Object.keys(c).length!==3||!Array.isArray(c.columns))fail("Expected DS-CALC columns, outputs and settings");const m=core.model("calc",c);expect(";");expect("END");expect(";");return {shape:"calc",store,...m,notes};}
        if(is("EXPAND")||is("MERGE")||is("SPLIT")||is("REPLACE")&&ts.slice(i+1).find(t=>t.type!=="comment")?.value==="TEXT"){
          const shape=is("EXPAND")?"vector":is("MERGE")?"merge":is("SPLIT")?"split":"text";if(shape==="vector"){expect("EXPAND");expect("VECTOR");expect("INTO");expect("COLUMNS")}else if(shape==="text"){expect("REPLACE");expect("TEXT")}else{expect(shape.toUpperCase());expect("COLUMNS")}expect("CONFIGURATION");
          let payload=str(x=>x);while(peek().type==="string")payload+=str(x=>x);const c=JSON.parse(payload),core=typeof ds38ShapeCore==="function"?ds61ExtendShape(ds38ShapeCore()):require("./vector-core.js").extend(require("./shape-core.js"));
          if(!c||Object.keys(c).length!==3)fail("Expected columns, outputs and settings");const m=core.model(shape,c);expect(";");expect("END");expect(";");return {shape,store,...m,notes};
        }
        if(is("REPLACE")){
          expect("REPLACE");expect("VALUES");expect("COLUMN");const column=str(alias);
          expect("USING");expect("FILE");const dictionary=str(filename);
          expect("AS");const output=str(alias);if(!output.trim()||key(output)==="rid")fail("Invalid or reserved output alias");
          expect("CASE");const sensitive=is("SENSITIVE");expect(sensitive?"SENSITIVE":"INSENSITIVE");
          expect("WHITESPACE");const whitespace=peek().value.toLowerCase();i++;
          const settings=(typeof ds37ReplaceCore==="function"?ds37ReplaceCore():require("../cp042-build46-work-order-navigation/replace-core.js")).config({whitespace,sensitive});
          let fingerprint=null;if(is("SHA256")){expect("SHA256");fingerprint=str(x=>x);if(!/^[0-9a-f]{64}$/.test(fingerprint))fail("Invalid dictionary SHA-256 pin");}
          expect(";");expect("END");expect(";");return {replace:true,store,column,dictionary,output,settings,fingerprint,notes};
        }
        if(is("DESCRIBE")){
          expect("DESCRIBE");expect("COLUMN");const column=str(alias);expect("AS");const output=str(alias);if(!output.trim()||output.trim()!==output||output.length>120||/^__DS__/i.test(output))fail("Invalid report alias");
          expect("SETTINGS");const frequency=typeof ds41DescribeCore==="function"?ds41DescribeCore():require("../cp042-build46-work-order-navigation/describe-core.js");
          let payload=str(x=>x);while(peek().type==="string")payload+=str(x=>x);const settings=frequency.config(JSON.parse(payload));expect(";");
          let grouping;if(is("GROUP")){expect("GROUP");expect("BY");expect("CONFIGURATION");let json=str(x=>x);while(peek().type==="string")json+=str(x=>x);const group=typeof ds44GroupedCore==="function"?ds44GroupedCore():require("../cp042-build46-work-order-navigation/grouped-core.js");grouping=group.config(JSON.parse(json));if(grouping.columns.some(x=>/^__DS__/i.test(x)))fail("Use logical Group By aliases");expect(";")}
          const build=typeof ds33BuildCore==="function"?ds33BuildCore():require("../cp042-build46-work-order-navigation/build-csv-core.js");let expression=null;
          if(is("APPLY")){
            expect("APPLY");expect("MASKS");const parts=[];while(peek().type!==";"&&peek().type!=="eof"){const t=peek();if(t.type==="string")parts.push(quote(alias(t.value)));else if(t.type==="("||t.type===")"||t.type==="word")parts.push(t.value);else fail("Invalid mask expression token");i++}
            expression=build.parse(parts.join(" "));if(!expression||build.inspect(expression).some(x=>/^__DS__/i.test(x)))fail("Use logical MASK aliases");expect(";");
          }
          expect("GENERATE");expect("REPORT");expect(";");expect("END");expect(";");return {describe:true,store,column,output,settings,expression,notes,...(grouping?{grouping}:{})};
        }
        if(is("DISTRIBUTION")){
          expect("DISTRIBUTION");expect("COLUMN");const column=str(alias);expect("AS");const output=str(alias);if(!output.trim()||output.trim()!==output||output.length>120||/^__DS__/i.test(output))fail("Invalid distribution alias");
          expect("SETTINGS");const frequency=typeof ds35FrequencyCore==="function"?ds35FrequencyCore():require("../cp042-build46-work-order-navigation/frequency-core.js");
          const settings=frequency.config(JSON.parse(str(x=>x)));expect(";");
          const build=typeof ds33BuildCore==="function"?ds33BuildCore():require("../cp042-build46-work-order-navigation/build-csv-core.js");let expression=null;
          if(is("APPLY")){
            expect("APPLY");expect("MASKS");const parts=[];while(peek().type!==";"&&peek().type!=="eof"){const t=peek();if(t.type==="string")parts.push(quote(alias(t.value)));else if(t.type==="("||t.type===")"||t.type==="word")parts.push(t.value);else fail("Invalid mask expression token");i++}
            expression=build.parse(parts.join(" "));if(!expression||build.inspect(expression).some(x=>/^__DS__/i.test(x)))fail("Use logical MASK aliases");expect(";");
          }
          expect("GENERATE");expect("DISTRIBUTION");expect(";");expect("END");expect(";");return {frequency:true,store,column,output,settings,expression,notes};
        }
        if(is("KEEP")){
          expect("KEEP");const columns=[],seen=new Set();let fullSource=false;
          if(is("ALL")){expect("ALL");expect("SOURCE");expect("COLUMNS");expect(";");fullSource=true;}
          while(is("COLUMN")){expect("COLUMN");const c=str(alias);if(!c.trim()||seen.has(key(c))||/^__DS__/i.test(c))fail("Invalid or duplicate COL alias");seen.add(key(c));columns.push(c);expect(";");}
          if(fullSource?columns.length!==0:!columns.length||columns.length>32)fail("KEEP must specify ALL SOURCE COLUMNS or 1–32 existing columns");
          const build=typeof ds33BuildCore==="function"?ds33BuildCore():require("../cp042-build46-work-order-navigation/build-csv-core.js");let expression=null;
          if(is("APPLY")){
            expect("APPLY");expect("MASKS");const parts=[];
            while(peek().type!==";"&&peek().type!=="eof"){
              const t=peek();if(t.type==="string")parts.push(quote(alias(t.value)));else if(t.type==="("||t.type===")"||t.type==="word")parts.push(t.value);else fail("Invalid mask expression token");i++;
            }
            expression=build.parse(parts.join(" "));if(!expression)fail("APPLY MASKS requires a mask expression");if(build.inspect(expression).some(x=>/^__DS__/i.test(x)))fail("Use logical MASK aliases");expect(";");
          }
          ds78CsvMask(expression);if(fullSource&&!expression)fail("All original source columns require one filter mask");expect("OUTPUT");const output=str(filename);if(output.trim()!==output||output.length>200||/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(output))fail("Invalid output filename");expect(";");
          expect("BUILD");expect("CSV");expect(";");expect("END");expect(";");return {buildCsv:true,store,columns,expression,output,notes,...(fullSource?{fullSource:true}:{})};
        }
        if(is("SAMPLE")){
          expect("SAMPLE");expect("ROWS");const t=peek();if(t.type!=="number"||! /^[1-9][0-9]*$/.test(t.value))fail("Expected positive integer sample size",t);i++;
          expect("SEED");const seed=str(x=>x);expect("USING");const samplePolicy=str(x=>x);expect("AS");const output=str(alias);
          if(!output.trim()||key(output)==="rid")fail("Invalid or reserved output alias");
          const sample=ds80SampleConfig({sampleSize:Number(t.value),seed,samplePolicy});
          expect(";");expect("END");expect(";");return {mask:true,store,column:"",other:"",output,mode:"SAMPLE",...sample,notes};
        }
        if(is("FILTER")||is("COMBINE")){
          let mode,op,column,other="",a="",b="",sensitive=false,codes=[],chain;
          const maskCore=typeof ds32MaskCore==="function"?ds32MaskCore():require("../cp042-build46-work-order-navigation/mask-core.js");
          if(is("COMBINE")){
            expect("COMBINE");expect("MASKS");expect("(");mode="COMBINE";
            if(is("NOT")){expect("NOT");op="NOT";column=str(alias);expect(")");}
            else {
              const operand=()=>str(alias),binary=()=>{const tok=peek();if(!ds75Operators.includes(tok.value)||tok.type!=="word")fail("Expected binary combination operator",tok);i++;return tok.value;};
              function ordered(depth){
                if(depth>31)fail("Combine Filter Masks supports at most 32 masks");
                const left=peek().type==="("?(expect("("),ordered(depth+1)):{masks:[operand()],operators:[]};
                left.operators.push(binary());left.masks.push(operand());expect(")");return left;
              }
              const c=ordered(1);column=c.masks[0];other=c.masks[1];op=c.operators[0];if(c.masks.length>2)chain=c;
            }
          }else{
            expect("FILTER");const tok=peek();mode=tok.value;if(!maskCore.modes.includes(mode))fail("Expected comparison mode",tok);i++;expect("COLUMN");column=str(alias);
            if(mode==="DATETIME"&&is("FROM")){expect("FROM");a=str(x=>x);expect("THROUGH");b=str(x=>x);op="BETWEEN";}
            else{const t=peek();op=t.value;if(!maskCore.operators[mode].includes(op))fail("Invalid comparison operator",t);i++;
              if(["TEXT","NUMERIC","DATETIME"].includes(mode)){a=str(x=>x);if(op==="BETWEEN"){expect("AND");b=str(x=>x);}}
              if(mode==="EXCEPTION"){while(peek().type==="string")codes.push(str(alias));}
            }
            if(mode==="TEXT"){if(is("CASE")){expect("CASE");if(is("SENSITIVE")){expect("SENSITIVE");sensitive=true;}else expect("INSENSITIVE");}}
          }
          expect("AS");const output=str(alias);if(!output.trim()||key(output)==="rid")fail("Invalid or reserved output alias");
          let whitespace;if(is("WHITESPACE")){expect("WHITESPACE");const t=peek();whitespace=t.value.toLowerCase();maskCore.policyCode(whitespace);i++;}
          const m={mask:true,store,column,other,output,mode,op,a,b,sensitive,codes,notes,...(chain?{chain}:{}),...(whitespace===undefined?{}:{whitespace})};ds75Chain(m);maskCore.config(m);
          expect(";");expect("END");expect(";");return m;
        }
        if(is("TRIM")){
          expect("TRIM");expect("WHITESPACE");expect("COLUMN");const column=str(alias);expect("AS");const output=str(alias);if(!output.trim()||key(output)==="rid")fail("Invalid or reserved output alias");expect("USING");const whitespace=peek().value.toLowerCase();i++;(typeof ds31NormalizeCore==="function"?ds31NormalizeCore():require("../cp042-build46-work-order-navigation/normalize-core.js")).config("trim","",whitespace);expect(";");expect("END");expect(";");return {normalize:true,store,column,output,mode:"trim",arg:"",whitespace,notes};
        }
        expect("NORMALIZE");expect("DATETIME");expect("COLUMN");const column=str(alias);expect("AS");const output=str(alias);if(!output.trim()||key(output)==="rid")fail("Invalid or reserved output alias");
        expect("USING");let mode="automatic",arg="";
        if(is("AUTOMATIC")){expect("AUTOMATIC");if(is("PREFER")){expect("PREFER");if(is("DMY")){expect("DMY");mode="dmy";}else{expect("MDY");mode="mdy";}}}
        else if(is("FORMAT")){expect("FORMAT");mode="format";arg=str(alias);}
        else if(is("EXCEL")){expect("EXCEL");const t=peek();if(t.type!=="number")fail("Expected Excel date system",t);i++;mode="excel";arg=t.value;}
        else fail("Expected AUTOMATIC, FORMAT or EXCEL");
        let whitespace;if(is("WHITESPACE")){expect("WHITESPACE");whitespace=peek().value.toLowerCase();i++;}
        (typeof ds31NormalizeCore==="function"?ds31NormalizeCore():require("../cp042-build46-work-order-navigation/normalize-core.js")).config(mode,arg,whitespace);
        expect(";");expect("END");expect(";");return {normalize:true,store,column,output,mode,arg,notes,...(whitespace===undefined?{}:{whitespace})};
      }
      expect("SOURCE");const source=str(filename);expect(";");
      expect("STORE");expect("AS");const store=str(alias);if(!store.trim())fail("Store alias cannot be blank");expect(";");
      expect("KEEP");let columns=null;
      if(is("ALL")) {expect("ALL");expect(";");}
      else {
        columns=[];const ord=new Set(),aliases=new Set();
        while(is("COLUMN")) {
          expect("COLUMN");const t=peek();if(t.type!=="number") fail("Expected a column ordinal",t);i++;
          const ordinal=Number(t.value);if(!Number.isSafeInteger(ordinal)||ordinal<1||ord.has(ordinal)) fail("Invalid or duplicate column ordinal",t);
          expect("AS");const columnAlias=str(alias), k=key(columnAlias);
          if(k==="rid"||aliases.has(k)) fail("Duplicate or reserved column alias: "+columnAlias);
          ord.add(ordinal);aliases.add(k);columns.push({ordinal,alias:columnAlias});expect(";");
        }
        if(!columns.length||columns.length>32) fail("KEEP must specify 1–32 columns");
      }
      expect("MATERIALIZE");expect(";");expect("END");expect(";");
      return {source,store,columns,notes};
    }
    expect("REQUIRES");
    const requires=[], requiresStores=[], declared=new Set(), dependencyKeys=new Set(), storeKeys=new Set();
    while(is("FILE")||is("STORE")){
      if(is("STORE")){expect("STORE");const a=str(alias);expect(";");if(!a.trim()||/^__DS__/i.test(a)||storeKeys.has(key(a)))fail("Invalid or duplicate STORE dependency: "+a);storeKeys.add(key(a));requiresStores.push(a);continue;}
      expect("FILE");const f=str(s=>/\.manifest\.json$/i.test(s)?(typeof ds42CsvCore==="function"?ds42CsvCore():require("../cp042-build46-work-order-navigation/csv-files-core.js")).manifestName(s):filename(s));expect(";");
      if(dependencyKeys.has(key(f)))fail("Duplicate or ambiguous FILE dependency: "+f);
      dependencyKeys.add(key(f));declared.add(f);requires.push(f);
    }
    if(!requires.length&&!requiresStores.length)fail("REQUIRES must declare at least one FILE or STORE");
    const main=calls(), procedures=[], subprocedures=[], byName=new Map();
    while(peek().type!=="eof") {
      const t=peek();let master;
      if(is("MASTER")) {expect("MASTER");expect("WORK");expect("ORDER");master=true;}
      else if(is("WORK")) {expect("WORK");expect("ORDER");master=false;}
      else if(is("PROCEDURE")||is("SUBPROCEDURE")) {master=is("PROCEDURE");i++;}
      else fail("Expected MASTER WORK ORDER or WORK ORDER",t);
      const n=str();expect(";");const notes=comments().map(x=>x.replace(/^\r?\n/,"").replace(/\r?\n$/,"")).join("\n\n");
      if(notes.length>10000) fail("Configuration notes exceed 10,000 characters");
      if(byName.has(key(n))) fail("Duplicate Work Order name: "+n);
      const d=master?{kind:"procedure",name:n,notes,calls:calls()}:{kind:"subprocedure",name:n,...steps(notes)};
      byName.set(key(n),d);(d.kind==="procedure"?procedures:subprocedures).push(d);
    }
    const seen=new Set(), jobs=[];
    function resolve(n, kind) {const d=byName.get(key(n)); if(!d||d.kind!==kind) throw Error("EXECUTE "+quote(n)+" must refer to a defined "+(kind==="procedure"?"Master Work Order":"Work Order")); if(seen.has(key(n))) throw Error("Repeated EXECUTE is not supported: "+n);seen.add(key(n));return d;}
    for(const n of main) {const p=resolve(n,"procedure");for(const c of p.calls) {const sub=resolve(c,"subprocedure"); jobs.push({...sub,master:p.name});}}
    if(jobs.some(j=>j.utility)&&jobs.length!==1)throw Error("Standalone CSV file utility requires exactly one Work Order");
    if(seen.size!==byName.size) throw Error("Every declared Work Order must be executed exactly once");
    const sources=new Set(jobs.flatMap(j=>j.utility?(j.utility.mode==="split"?[j.utility.source]:[...j.utility.sources,...(j.utility.manifestName?[j.utility.manifestName]:[])]):j.replace?[j.dictionary]:!j.normalize&&!j.mask&&!j.buildCsv&&!j.frequency&&!j.describe&&!j.shape?[j.source]:[]));
    for(const source of sources)if(!declared.has(source))throw Error("SOURCE not declared in REQUIRES (exact filename required): "+source);
    for(const file of requires)if(!sources.has(file))throw Error("Unused FILE dependency: "+file);
    const usedStores=new Set(),generatedStores=new Set();
    for(const j of jobs){if(j.utility)continue;if(j.normalize||j.mask||j.buildCsv||j.frequency||j.describe||j.replace||j.shape){if(!generatedStores.has(j.store)){if(!requiresStores.includes(j.store))throw Error("STORE not declared in REQUIRES: "+j.store);usedStores.add(j.store);}}else generatedStores.add(j.store);}
    for(const st of requiresStores)if(!usedStores.has(st))throw Error("Unused STORE dependency: "+st);
    return {requires,...(requiresStores.length?{requiresStores}:{}),main,procedures,subprocedures,jobs};
  }
  function note(s) {
    if (!s || !s.trim()) return "";
    return "{\n"+s.replaceAll("}","}}")+"\n}\n";
  }
  function stepText(d) {
    if(d.utility){
      const u=typeof ds42CsvCore==="function"?ds42CsvCore():require("../cp042-build46-work-order-navigation/csv-files-core.js");
      const chars=Array.from(JSON.stringify(u.cfg(d.utility))),parts=[];
      for(let i=0;i<chars.length;i+=60)parts.push(quote(chars.slice(i,i+60).join("")));
      return note(d.notes)+"BEGIN\n    "+d.utility.mode.toUpperCase()+" CSV FILES CONFIGURATION\n        "+parts.join("\n        ")+";\nEND;\n";
    }
    if(d.shape){
      const core=typeof ds38ShapeCore==="function"?ds61ExtendShape(ds38ShapeCore()):require("./vector-core.js").extend(require("./shape-core.js"));
      const m=core.model(d.shape,d);
      const chars=Array.from(JSON.stringify(m)),parts=[];for(let i=0;i<chars.length;i+=60)parts.push(quote(chars.slice(i,i+60).join("")));return note(d.notes)+"BEGIN\n    USE STORE "+quote(d.store)+";\n    "+(d.shape==="vector"?"EXPAND VECTOR INTO COLUMNS":d.shape==="calc"?"CALCULATE COLUMN":d.shape==="text"?"REPLACE TEXT":d.shape.toUpperCase()+" COLUMNS")+" CONFIGURATION\n        "+parts.join("\n        ")+";\nEND;\n";
    }
    if(d.replace){
      const settings=(typeof ds37ReplaceCore==="function"?ds37ReplaceCore():require("../cp042-build46-work-order-navigation/replace-core.js")).config(d.settings);
      return note(d.notes)+"BEGIN\n    USE STORE "+quote(d.store)+";\n    REPLACE VALUES COLUMN "+quote(d.column)+" USING FILE "+quote(filename(d.dictionary))+" AS "+quote(d.output)+" CASE "+(settings.sensitive?"SENSITIVE":"INSENSITIVE")+" WHITESPACE "+settings.whitespace.toUpperCase()+(d.fingerprint?" SHA256 "+quote(d.fingerprint):"")+";\nEND;\n";
    }
    if(d.describe){
      const frequency=typeof ds41DescribeCore==="function"?ds41DescribeCore():require("../cp042-build46-work-order-navigation/describe-core.js"),build=typeof ds33BuildCore==="function"?ds33BuildCore():require("../cp042-build46-work-order-navigation/build-csv-core.js");
      return note(d.notes)+"BEGIN\n    USE STORE "+quote(d.store)+";\n    DESCRIBE COLUMN "+quote(d.column)+" AS "+quote(d.output)+" SETTINGS "+Array.from(JSON.stringify(frequency.config(d.settings))).reduce((a,c,i)=>{if(i%60===0)a.push("");a[a.length-1]+=c;return a},[]).map(quote).join("\n        ")+";"+(d.grouping?"\n    GROUP BY CONFIGURATION "+Array.from(JSON.stringify((typeof ds44GroupedCore==="function"?ds44GroupedCore():require("../cp042-build46-work-order-navigation/grouped-core.js")).config(d.grouping))).reduce((a,c,i)=>{if(i%60===0)a.push("");a[a.length-1]+=c;return a},[]).map(quote).join("\n        ")+";":"")+(d.expression?"\n    APPLY MASKS "+build.format(d.expression)+";":"")+"\n    GENERATE REPORT;\nEND;\n";
    }
    if(d.frequency){
      const frequency=typeof ds35FrequencyCore==="function"?ds35FrequencyCore():require("../cp042-build46-work-order-navigation/frequency-core.js"),build=typeof ds33BuildCore==="function"?ds33BuildCore():require("../cp042-build46-work-order-navigation/build-csv-core.js");
      return note(d.notes)+"BEGIN\n    USE STORE "+quote(d.store)+";\n    DISTRIBUTION COLUMN "+quote(d.column)+" AS "+quote(d.output)+" SETTINGS "+quote(JSON.stringify(frequency.config(d.settings)))+";"+(d.expression?"\n    APPLY MASKS "+build.format(d.expression)+";":"")+"\n    GENERATE DISTRIBUTION;\nEND;\n";
    }
    if(d.buildCsv){
      ds78CsvMask(d.expression);if(d.fullSource&&(!d.expression||d.columns.length))throw Error("All original source columns require one filter mask and no selected COLs");
      const build=typeof ds33BuildCore==="function"?ds33BuildCore():require("../cp042-build46-work-order-navigation/build-csv-core.js");
      return note(d.notes)+"BEGIN\n    USE STORE "+quote(d.store)+";\n    "+(d.fullSource?"KEEP ALL SOURCE COLUMNS;":"KEEP\n"+d.columns.map(c=>"        COLUMN "+quote(c)+";").join("\n"))+(d.expression?"\n    APPLY MASKS "+build.format(d.expression)+";":"")+"\n    OUTPUT "+quote(d.output)+";\n    BUILD CSV;\nEND;\n";
    }
    if(d.mask){
      const head=note(d.notes)+"BEGIN\n    USE STORE "+quote(d.store)+";\n    ";
      let line;
      if(d.mode==="SAMPLE"){const p=ds80SampleConfig(d);return head+"SAMPLE ROWS "+p.sampleSize+" SEED "+quote(p.seed)+" USING "+quote(p.samplePolicy)+" AS "+quote(d.output)+";\nEND;\n";}
      if(d.mode==="COMBINE"){const c=ds75Chain(d);line="COMBINE MASKS "+(c?ds75Expression(c,quote):"("+(d.op==="NOT"?"NOT "+quote(d.column):quote(d.column)+" "+d.op+" "+quote(d.other))+")");}
      else {line="FILTER "+d.mode+" COLUMN "+quote(d.column)+" "+d.op;
        if(["TEXT","NUMERIC","DATETIME"].includes(d.mode)){line+=" "+quote(d.a);if(d.op==="BETWEEN")line+=" AND "+quote(d.b);}
        if(d.mode==="EXCEPTION")line+=" "+d.codes.map(quote).join(" ");
        if(d.mode==="TEXT")line+=" CASE "+(d.sensitive?"SENSITIVE":"INSENSITIVE");
      }
      return head+line+" AS "+quote(d.output)+(d.whitespace===undefined?"":" WHITESPACE "+d.whitespace.toUpperCase())+";\nEND;\n";
    }
    if(d.normalize){if(d.mode==="trim")return note(d.notes)+"BEGIN\n    USE STORE "+quote(d.store)+";\n    TRIM WHITESPACE COLUMN "+quote(d.column)+" AS "+quote(d.output)+" USING "+d.whitespace.toUpperCase()+";\nEND;\n";const mode=d.mode==="dmy"?"AUTOMATIC PREFER DMY":d.mode==="mdy"?"AUTOMATIC PREFER MDY":d.mode==="format"?"FORMAT "+quote(d.arg):d.mode==="excel"?"EXCEL "+d.arg:"AUTOMATIC";return note(d.notes)+"BEGIN\n    USE STORE "+quote(d.store)+";\n    NORMALIZE DATETIME COLUMN "+quote(d.column)+" AS "+quote(d.output)+" USING "+mode+(d.whitespace===undefined?"":" WHITESPACE "+d.whitespace.toUpperCase())+";\nEND;\n";}
    return note(d.notes)+"BEGIN\n    SOURCE "+quote(d.source)+";\n    STORE AS "+quote(d.store)+";\n    KEEP"+(d.columns===null?" ALL;": "\n"+d.columns.map(c=>"        COLUMN "+c.ordinal+" AS "+quote(c.alias)+";").join("\n"))+"\n    MATERIALIZE;\nEND;\n";
  }
  function serialize(model) {
    const block = calls=>"BEGIN\n"+calls.map(n=>"    EXECUTE "+quote(n)+";").join("\n")+"\nEND;\n";
    // Generate the manifest from the external sources in main-program call order.
    // Imported files are re-exported verbatim by the adapter, not via this serializer.
    const procedures=new Map(model.procedures.map(p=>[key(p.name),p]));
    const subs=new Map(model.subprocedures.map(p=>[key(p.name),p]));
    const files=[],stores=[],generated=new Set();
    for(const n of model.main){
      const p=procedures.get(key(n));if(!p)throw Error("Undefined MASTER WORK ORDER: "+n);
      for(const c of p.calls){
        const sub=subs.get(key(c));if(!sub)throw Error("Undefined WORK ORDER: "+c);
        if(sub.utility){const u=(typeof ds42CsvCore==="function"?ds42CsvCore():require("../cp042-build46-work-order-navigation/csv-files-core.js")).cfg(sub.utility);if(u.mode==="split")files.push(u.source);else files.push(...u.sources,...(u.manifestName?[u.manifestName]:[]));continue;}if(sub.replace)files.push(filename(sub.dictionary));if(sub.normalize||sub.mask||sub.buildCsv||sub.frequency||sub.describe||sub.replace||sub.shape){if(!generated.has(sub.store))stores.push(sub.store);}else{files.push(filename(sub.source));generated.add(sub.store);}
      }
    }
    const manifest="REQUIRES\n"+[...[...new Set(files)].map(f=>"    FILE "+quote(f)+";"),...[...new Set(stores)].map(st=>"    STORE "+quote(st)+";")].join("\n")+"\n\n";
    const text=manifest+block(model.main)+"\n"+model.procedures.map(p=>"MASTER WORK ORDER "+quote(p.name)+";\n"+note(p.notes)+block(p.calls)).join("\n")+"\n"+model.subprocedures.map(p=>"WORK ORDER "+quote(p.name)+";\n"+stepText(p)).join("\n");
    parse(text);return text;
  }
  return Object.freeze({parse,serialize,stepText,key,name,filename,LIMIT});
}
if (typeof module==="object" && module.exports) module.exports=ds30Core();
