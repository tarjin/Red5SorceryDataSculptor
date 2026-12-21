(function(html){
 const exact=(a,b)=>{if(html.split(a).length!==2)throw Error("Build 47 anchor mismatch: "+a.slice(0,100));html=html.replace(a,()=>b)};
 exact('<button class="primary" id="cp040Certify"','<label class="field" style="flex:1;min-width:220px">Certifier ID (required)<input id="ds47Certifier" type="text" placeholder="Enter your name or user ID" autocomplete="off" spellcheck="false" required><small class="muted" id="ds47Current">8–150 characters. Use a name, user ID or other identifier meaningful to you or your organization.</small></label><label class="field" style="flex:1;min-width:220px">Project ID (optional)<input id="ds50Project" type="text" placeholder="Enter a project name, code or ID" autocomplete="off" spellcheck="false"><small class="muted" id="ds50ProjectHelp">Optional · up to 150 characters</small></label><button class="primary" id="cp040Certify"');
 exact('cerName=await allocateAndWriteCER(c.dir,{purpose,zip});','const ds47Fields=await DS47UI.observe(c.ds47Certifier,c.ds50Project||"");cerName=await allocateAndWriteCER(c.dir,{purpose,zip,...ds47Fields});');
 exact('const target=await activateSuitcase(c.dir,cerName);','if(verified.certifierId!==ds47Fields.certifierId||verified.projectId!==ds47Fields.projectId||JSON.stringify(verified.environment)!==JSON.stringify(ds47Fields.environment))throw Error("Build 47 certificate readback mismatch");const ds47Session=DS47.sessionRecord(cerName,await DS47.sha256(new Uint8Array(await f.arrayBuffer())),verified);const target=await activateSuitcase(c.dir,cerName);DS47UI.setActive(target,ds47Session);c.ds47Certifier="";c.ds50Project="";');
 exact('cp040Context=c;suitcase=null;','DS47UI.clearActive();cp040Context=c;suitcase=null;');
 exact('!cp041PurposeValid(c.purpose)||(c.mode===\'keep\'&&!!c.zipError)||(suitcase&&!cp040Dirty(c)&&!ds30RecertAllowed(c)))return;','!cp041PurposeValid(c.purpose)||!DS47UI.validId(c.ds47Certifier)||!DS47UI.validProject(c.ds50Project||"")||(c.mode===\'keep\'&&!!c.zipError)||(suitcase&&!cp040Dirty(c)&&!ds30RecertAllowed(c)))return;');
 // The inherited Rust/WASM parser and 32-column fan-out stay byte-identical.
 const a=html.indexOf('function panel(r,s,p,i){'),b=html.indexOf('\n selectEditor=function(r){',a);
 if(a<0||b<a||html.indexOf('function panel(r,s,p,i){',a+1)>=0)throw Error("Build 47 picker anchor mismatch");
 html=html.slice(0,a)+'function panel(r,s,p,i){return DS47UI.panel(r,s,p,i,lock,aliasDefault); }'+html.slice(b);
 exact('p.chosen=all?p.headers.map((_,i)=>i+1):[];s.opened.add(p.name);render();});\n };','p.chosen=all?p.headers.map((_,i)=>i+1):[];s.opened.add(p.name);render();});\n DS47UI.bind(s,lock);\n };');
 exact('maps.add(x.names.MAP.final);j.result=x;p.materializationCommitted=true;', 'maps.add(x.names.MAP.final);j.result=x;facts.ds47Materialization=DS47UI.materializationMetrics(x);p.materializationCommitted=true;');
 exact('delete p.restore;}\n        p.status="Header inspected', 'delete p.restore;}else {await DS47UI.preparePicker(target,p);}\n        p.status="Header inspected');
 exact('function dsSendUsage(event){','function dsSendUsage(event){return;');
 exact('href="ai/"','href="ai/"');
 html=html.replace('> Suitcases</button>','> Personal Suitcases</button>');
 return html;
})
