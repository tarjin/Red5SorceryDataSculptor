// Read the actively pinned immutable UI source; historical assets remain untouched.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),assert=require("node:assert/strict");
module.exports=function readActiveUI(){
  const launcher=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
  const pin=launcher.match(/\["(workflow-ui-([a-f0-9]{16})\.js)","([a-f0-9]{64})"\]/);
  assert(pin,"Active UI asset pin missing");
  const [,filename,prefix,expected]=pin;
  assert.equal(prefix,expected.slice(0,16),"UI file name does not match its fingerprint");
  const bytes=fs.readFileSync(path.join(__dirname,filename));
  assert.equal(crypto.createHash("sha256").update(bytes).digest("hex"),expected,"Active UI fingerprint mismatch");
  return {filename,bytes};
};
