const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),test=require("node:test");
const W=require("./workflow-core.js");
const reference=fs.readFileSync(path.join(__dirname,"DS-WORKFLOW-LANGUAGE-REFERENCE.md"),"utf8");
const programs=[...reference.matchAll(/```dsworkflow\n([\s\S]*?)```/g)].map(m=>m[1]);
test("language reference contains only the designated runnable and parser-only full examples",()=>{
  assert.equal(programs.length,2);
  assert.equal(programs[0],fs.readFileSync(path.join(__dirname,"DS-Q1.dsworkflow"),"utf8"));
  const model=W.parse(programs[0]);
  assert.deepEqual(model.requires,["Fixture_500.csv"]);
  assert.equal(model.jobs.length,1);
  assert.equal(model.jobs[0].columns.length,16);
});
test("language reference's extensibility example is parser-valid with two procedures, three subprocedures and two dependencies",()=>{
  const model=W.parse(programs[1]);
  assert.deepEqual(model.requires,["A.csv","B.csv"]);
  assert.equal(model.main.length,2);
  assert.equal(model.procedures.length,2);
  assert.equal(model.subprocedures.length,3);
  assert.deepEqual(model.jobs.map(j=>j.source),["A.csv","A.csv","B.csv"]);
  assert.deepEqual(W.parse(W.serialize(model)),model);
});
