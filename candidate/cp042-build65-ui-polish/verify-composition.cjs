// Run from any directory inside a checkout: node candidate/cp042-build30/verify-composition.cjs
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const root=process.env.DS_BASELINE_ROOT||path.resolve(__dirname,"../..");
const read=n=>fs.readFileSync(path.join(__dirname,n),"utf8");
(async()=>{
  const outer=read("index.html"),script=outer.slice(outer.indexOf("<script>")+8,outer.lastIndexOf("</script>"));
  new vm.Script(script);
  
  const status={setAttribute(){}};
  const assets=new Map([
    ["/candidate/cp042-build18/index.html",fs.readFileSync(path.join(root,"candidate/cp042-build18/index.html"))],
    ...["normalize-core.js","normalize-ui.js","mask-core.js","mask-ui.js","build-csv-core.js","build-csv-ui.js","preview-core.js","preview-ui.js","frequency-core.js","frequency-ui.js","replace-core.js","replace-ui.js","shape-core.js","describe-core.js","describe-ui.js","csv-files-core.js","csv-files-ui.js","grouped-core.js","calc-ui.js"].map(n=>["/candidate/cp042-build46-work-order-navigation/"+n,fs.readFileSync(path.join(root,"candidate/cp042-build46-work-order-navigation",n))]),
    ...["shape-ui.js","workflow-core.js","workflow-ui.js","navigation-ui.js","vector-core.js","vector-ui.js","calc-core.js","letter-case-ui.js","governance-core.js","governance-ui.js","patch-generated.js","fingerprint-runtime.js","datastory-core.js","datastory-ui.js","directory-core.js","directory-ui.js","json-import-core.js","parquet-vendor.js","parquet-import-core.js","hierarchy-import-core.js","parquet-hierarchy-core.js","import-runtime.js"].map(n=>["/candidate/cp042-build65-ui-polish/"+n,Buffer.from(read(n))]),
    ["/app/engine-cp036-base.html",fs.readFileSync(path.join(root,"app/engine-cp036-base.html"))],
  ]);
  const fetch=async(url)=>{
    const requested=new URL(url,"http://localhost");
    const b=assets.get(requested.pathname);
    assert(b,"Missing asset "+url);
    if(requested.pathname.endsWith(".js")){
      assert.equal(requested.searchParams.get("sha256"),crypto.createHash("sha256").update(b).digest("hex"),"Content-specific cache key: "+requested.pathname);
    }
    return {ok:true,text:async()=>b.toString("utf8"),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
  };
  async function evaluate(html){
    const js=html.slice(html.indexOf("<script>")+8,html.lastIndexOf("</script>"));
    return new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>reject(Error(status.textContent||"No generated HTML")),15000);
      const document={getElementById:()=>status,open(){},write(v){clearTimeout(timeout);resolve(v);},close(){}};
      const c=vm.createContext({console,TextEncoder,TextDecoder,Uint8Array,crypto:crypto.webcrypto,atob,btoa,setTimeout,clearTimeout,fetch,document,URL,location:{href:"http://localhost/candidate/cp042-build65-ui-polish/"}});
      vm.runInContext(js,c);
    });
  }
  const composed=await evaluate(outer);
  const inner=await evaluate(composed);
  assert(inner.includes('tagline.id="ds65-privacy-tagline"'));
  assert(inner.includes('Sovereign by design. Your data. Your private Suitcases. Local processing, no cloud uploads.'));
  assert(inner.includes('brandTitle.after(tagline)'));
  for(const phrase of ['utilityView="DS65 CSV Utility"','utilitySummary.textContent="CSV Utilities"','encoding.textContent="Windows-1252 CSV to UTF-8";encoding.disabled=true','openUtility(split.id)','openUtility(combine.id)','panel.hidden=!(utilityActive&&shortcut===id)'])assert(inner.includes(phrase),phrase);
  assert(inner.includes("function ds64InstallMore"));assert(inner.includes("https://paypal.me/SymphonyCSVStudio"));assert(inner.includes("DS-Portable — Coming Soon"));assert(inner.includes("ds64-portable-contact"));assert(inner.includes("Honour-system licensing"));assert(inner.includes("Free updates for life"));assert(inner.includes('href="https://www.linkedin.com/in/red5sorcery/" target="_blank" rel="noopener noreferrer">Contact Tarjin Rahman</a>'));assert(!inner.includes("Email a request"));assert(inner.includes("function ds62CaseEditor"));assert(inner.includes("Change Letter Case"));assert(inner.includes("SENTENCE_CASE TITLE_CASE"));assert(inner.includes("function ds61VectorCore"));assert(inner.includes("Expand Vector into Columns"));assert(inner.includes("function installDS48Fingerprint"));assert(inner.includes("79018d9f950f7aaf64035a333b80e4252f98ec06064971bd4bfdec0493495b3c"));assert(inner.includes("65-candidate"));assert(inner.includes("function installDS49"));assert(inner.includes("function installDS52"));assert(inner.includes("Clear All Annotations"));assert(inner.includes("function clearAnnotations"));assert(inner.includes("function installDS57Import"));assert(inner.includes("DS58JSON"));assert(inner.includes("DS59Parquet"));assert(inner.includes("DS60Hierarchy"));assert(inner.includes("DS60ParquetHierarchy"));assert(inner.includes("Recorded value — not recomputed or verified"));assert(inner.includes("function installDS47"));assert(inner.includes("DS47UI.setActive"));assert(inner.includes("DS47UI.bind(s,lock)"));assert(inner.includes("function ds46Install"));assert(inner.includes("function ds45Editor"));assert(inner.includes("calculatedcolumn"));assert(inner.includes("function ds38Run"));assert(inner.includes("ds38Editor(r)"));assert(inner.includes("function ds39Analyze"));assert(inner.includes("splitcolumns"));assert(inner.includes("replacetext"));assert(inner.includes("ds40Column"));assert(inner.includes("REPLACE TEXT"));assert(inner.includes("function ds37Run"));assert(inner.includes("ds37Editor(r)"));assert(inner.includes("function ds35Run"));assert(inner.includes("ds35Editor(r)"));assert(inner.includes("ds34Install();"));assert(inner.includes("Row Number Range"));assert(inner.includes("function ds34BindInputs"));assert(inner.includes("ds30Install();"));assert(inner.includes("function ds33Transform"));assert(inner.includes("cp031Editor=ds33Editor;"));assert(inner.includes("ds30InstallConsolePresentation();"));assert(inner.includes("function ds30ConsoleReportHtml"));assert(inner.includes("let ds31Editor,ds31Bind;"));assert(inner.includes("ds30ManualSuccess(r,s,j)"));assert(inner.includes("ds30-view-current"));assert(inner.includes("function ds31Transform"));assert(inner.includes("if((node.fxId==='normalizedatetime'||node.fxId==='trimwhitespace'))return ds31Editor(r);"));assert(inner.includes("n>32768||String(n)!==row[4]"));
  assert(inner.includes('id="ds65-theme"'));assert(inner.includes('id="cp040Purpose" required aria-describedby="cp041PurposeCount"'));assert(inner.includes('id="ds47Certifier" aria-describedby="ds47Current"'));assert(!inner.includes('>Procedures</div>'));
  assert(inner.includes("ds30WorkflowRefs.has(r)"));
  assert(inner.includes("j.p.ds30ReceiptRetained=true;"));
  assert(inner.includes('href="ai/"'));assert(!inner.includes('href="../cp042-build46-work-order-navigation/ai/"'));assert(fs.existsSync(path.join(__dirname,"ai/index.html")));
  assert(inner.includes('id="ds56-resources"'));assert(inner.includes('href="https://red5sorcerydatasculptor.com/labs/" target="_blank" rel="noopener noreferrer"'));assert.equal((inner.match(/id="ds56-resources"/g)||[]).length,1);
  assert(!inner.includes("DS-STEPS and DS-SQL are proposed"));
  for(const script of inner.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))new vm.Script(script[1]);
  if(process.argv[2]==="--emit"){if(!process.argv[3])throw Error("--emit needs a destination");fs.writeFileSync(process.argv[3],inner);}
  console.log("PASS — frozen Build 19 and CP036 fingerprint checks, complete Normalize candidate HTML composition, runtime syntax and workflow guard/receipt anchors");
})().catch(e=>{console.error(e);process.exit(1);});
