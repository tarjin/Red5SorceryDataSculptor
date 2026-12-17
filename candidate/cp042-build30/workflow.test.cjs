const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const W=require("./workflow-core.js"),sample=fs.readFileSync(path.join(__dirname,"DS-Data-Games.dsworkflow"),"utf8");
const replace=(a,b)=>sample.replace(a,b);
test("Data Games: exact 16-column sample",()=>{const p=W.parse(sample);assert.equal(p.jobs.length,1);assert.equal(p.jobs[0].source,"Fixture_29M_Plus.csv");assert.deepEqual(p.requires,["Fixture_29M_Plus.csv"]);assert.deepEqual(p.jobs[0].columns.map(c=>c.ordinal),Array.from({length:16},(_,i)=>i+1));assert.equal(p.jobs[0].columns[15].alias,"DECIMALS");});
test("import/export round trip preserves logical program",()=>{const p=W.parse(sample);assert.deepEqual(W.parse(W.serialize(p)),p);});
test("UTF-8 BOM, CRLF, case insensitive keywords",()=>{assert.equal(W.parse("\ufeff"+sample.replaceAll("\n","\r\n").replaceAll("EXECUTE","call")).jobs.length,1);});
test("Pascal apostrophes and comment content",()=>{const p=W.parse(sample);p.procedures[0].name="T's experiment";p.main[0]="T's experiment";p.subprocedures[0].notes="  A { note } and 'quotes'\n  whitespace  ";const text=W.serialize(p);assert.match(text,/'T''s experiment'/);assert.equal(W.parse(text).jobs[0].notes,p.subprocedures[0].notes);});
test("KEEP ALL supported",()=>{const p=W.parse(sample);p.subprocedures[0].columns=null;assert.equal(W.parse(W.serialize(p)).jobs[0].columns,null);});
test("Store alias is logical, not a physical path",()=>{const p=W.parse(replace("STORE AS 'Fixture_29M_Plus.csv'","STORE AS 'Crime Data'"));assert.equal(p.jobs[0].store,"Crime Data");});
for(const [label,transform] of [
 ["missing REQUIRES block",s=>s.replace(/^REQUIRES[\s\S]*?(?=BEGIN)/,"")],
 ["empty REQUIRES block",s=>s.replace("    FILE 'Fixture_29M_Plus.csv';","")],
 ["undeclared source",s=>s.replace("SOURCE 'Fixture_29M_Plus.csv'","SOURCE 'Other.csv'")],
 ["unused dependency",s=>s.replace("REQUIRES","REQUIRES\n    FILE 'Unused.csv';")],
 ["duplicate dependency",s=>s.replace("REQUIRES","REQUIRES\n    FILE 'Fixture_29M_Plus.csv';")],
 ["case-ambiguous dependencies",s=>s.replace("REQUIRES","REQUIRES\n    FILE 'fixture_29m_plus.csv';")],
 ["case-mismatched dependency",s=>s.replace("FILE 'Fixture_29M_Plus.csv'","FILE 'fixture_29m_plus.csv'")],
 ["path-like dependency",s=>s.replace("FILE 'Fixture_29M_Plus.csv'","FILE '../Fixture_29M_Plus.csv'")],
 ["governed dependency",s=>s.replace("FILE 'Fixture_29M_Plus.csv'","FILE '__DS__foo.csv'")],
 ["unsupported dependency kind",s=>s.replace("FILE 'Fixture_29M_Plus.csv'","FILE 'Fixture_29M_Plus.txt'")],
 ["undefined call",s=>s.replace("EXECUTE 'Build 28 DS-Q6 29014718-row trial 6'","EXECUTE 'Unknown'")],
 ["duplicate names across hierarchy",s=>s.replaceAll("'Select Source and Materialize Columns'","'build 28 ds-q6 29014718-row trial 6'")],
 ["wrong call type",s=>s.replace("EXECUTE 'Build 28 DS-Q6 29014718-row trial 6'","EXECUTE 'Select Source and Materialize Columns'")],
 ["repeated call",s=>s.replace("EXECUTE 'Select Source and Materialize Columns';","EXECUTE 'Select Source and Materialize Columns'; EXECUTE 'Select Source and Materialize Columns';")],
 ["duplicate ordinal",s=>s.replace("COLUMN 2 AS","COLUMN 1 AS")],
 ["duplicate alias",s=>s.replace("COLUMN 2 AS 'GEO'","COLUMN 2 AS 'ref_date'")],
 ["reserved RID alias",s=>s.replace("'REF_DATE'","'RID'")],
 ["source traversal",s=>s.replace("SOURCE 'Fixture_29M_Plus.csv'","SOURCE '../Fixture_29M_Plus.csv'")],
 ["governed file as source",s=>s.replace("SOURCE 'Fixture_29M_Plus.csv'","SOURCE '__DS__foo.csv'")],
 ["unknown instruction",s=>s.replace("MATERIALIZE;","EXECUTE SHELL;")],
 ["missing terminator",s=>s.replace("MATERIALIZE;","MATERIALIZE")],
 ["unclosed comment",s=>s.replace("}\nBEGIN","BEGIN")],
 ["unsupported version header",s=>"VERSION 1;\n"+s],
 ["arbitrary JavaScript",s=>s.replace("MATERIALIZE;","alert('hi');")],
 ["unreachable declaration",s=>s+"\nMASTER WORK ORDER 'Extra'; BEGIN EXECUTE 'Select Source and Materialize Columns'; END;"],
])test("refuse "+label,()=>assert.throws(()=>W.parse(transform(sample))));
test("bounded workflow size",()=>assert.throws(()=>W.parse(" ".repeat(W.LIMIT+1)),/limit/));

test("GUI serialization derives unique FILE declarations in main-program order",()=>{
 const d=(name,source)=>({name,source,store:source,notes:"",columns:null});
 const m={main:["Master"],procedures:[{name:"Master",calls:["First","Second","Again"]}],subprocedures:[d("Second","B.csv"),d("First","A.csv"),d("Again","A.csv")]};
 const text=W.serialize(m);assert.match(text,/^REQUIRES\n    FILE 'A.csv';\n    FILE 'B.csv';/);
 const p=W.parse(text);assert.deepEqual(p.requires,["A.csv","B.csv"]);assert.equal(p.jobs.length,3);
 assert.equal(p.jobs[2].source,"A.csv");
});
test("canonical terminology is generated; legacy prototypes remain importable",()=>{
 const model=W.parse(sample),legacy=sample.replaceAll("MASTER WORK ORDER","PROCEDURE").replaceAll("WORK ORDER","SUBPROCEDURE").replaceAll("EXECUTE","CALL");
 assert.deepEqual(W.parse(legacy),model);
 const generated=W.serialize(W.parse(legacy));
 assert.match(generated,/MASTER WORK ORDER '/);assert.match(generated,/\nWORK ORDER '/);assert.match(generated,/EXECUTE '/);
 assert.doesNotMatch(generated,/\b(?:PROCEDURE|SUBPROCEDURE|CALL)\b/);
 assert.deepEqual(W.parse(sample.replaceAll("EXECUTE","execute").replaceAll("MASTER WORK ORDER","master\n work order")),model);
});
