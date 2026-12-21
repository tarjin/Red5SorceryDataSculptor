const test=require('node:test'),assert=require('node:assert/strict'),D=require('./governance-core.js');
test('32 column execution, complete 16,384 source metadata',()=>{
 const h=Array.from({length:16384},(_,i)=>'column_'+(i+1));const rows=D.headerInventory(h);assert.equal(rows.length,16384);assert.equal(rows.at(-1).excel,'XFD');assert.equal([...D.dictionaryRecords(h)].length,16385);
 assert.equal(D.validateSelection(Array.from({length:32},(_,i)=>i+1),h.length).length,32);assert.throws(()=>D.validateSelection(Array.from({length:33},(_,i)=>i+1),h.length));assert.throws(()=>D.addSelection([1,2],[16385],h.length));
});
test('CSV exact quoted multiline cells; all 16,384 entries; UTF-8 limit',()=>{
 const h=Array.from({length:16384},(_,i)=>i===1?'quoted, "line"\nnext':'c'+i);
 const dict=new Map([[2,{definition:'definition, "quoted"\nline',usageNotes:'é'}]]);
 const rows=D.parseDictionary([...D.dictionaryRecords(h,dict)].join(''),{cellByteLimit:16*1024*1024});assert.equal(rows.length,16384);assert.equal(rows[1].header,h[1]);assert.equal(rows[1].definition,dict.get(2).definition);
 assert.throws(()=>D.parseDictionary('Header,Definition,Usage Notes\nA,éé,\n',{cellByteLimit:3}));assert.throws(()=>D.parseDictionary('Header,Definition\nA,v\n',{cellByteLimit:1024}));
});
test('duplicate/blank/unmatched imports require explicit resolution; blanks preserve',()=>{
 const h=['A','A','','C'],existing=new Map([[4,{definition:'keep',usageNotes:'keep too'}]]);
 const entries=D.parseDictionary('Header,Definition,Usage Notes\nA,new,\n,blank,\nC,,note\nUnknown,no,\n',{cellByteLimit:100});
 let p=D.previewImport(h,entries,existing);assert.deepEqual(p.map(x=>x.status),['ambiguous','ambiguous','changed','unmatched']);assert.throws(()=>D.commitPreview(p,existing));
 p=D.previewImport(h,entries,existing,new Map([[1,2],[2,3]]),new Set([4]));const m=D.commitPreview(p,existing);assert.equal(m.get(2).definition,'new');assert.equal(m.get(3).definition,'blank');assert.equal(m.get(4).definition,'keep');assert.equal(m.get(4).usageNotes,'note');
});
test('certification evidence, cache recovery and tamper refusal',async()=>{
 assert.throws(()=>D.certifierId('short'));assert.equal(D.certifierId('Analyst001'),'Analyst001');
 const name='__DS__CERT__20261220T230000000Z__12345678-1234-4123-8123-123456789abc.html';
 const snapshot=D.environment({hardwareConcurrency:4,deviceMemory:8});const fields=D.certificateFields('Analyst001',snapshot);
 const bytes=new TextEncoder().encode('canonical test certificate');const digest=await D.sha256(bytes);const active=D.sessionRecord(name,digest,fields),store=new Map();
 const storage={setItem(k,v){store.set(k,v)}};
 const restored=await D.verifiedSession(active,storage,'cert',async()=>bytes,()=>fields);assert.equal(restored.certificateSha256,digest);assert.equal(JSON.parse(store.get('cert')).certifierId,'Analyst001');
 assert.match(D.receiptEvidence(restored,{elapsedMs:20}),/DS47_CERTIFIER_ID: "Analyst001"/);
 await assert.rejects(D.verifiedSession(active,storage,'cert',async()=>new TextEncoder().encode('tampered'),()=>fields));await assert.rejects(D.verifiedSession(null,storage,'cert',async()=>bytes,()=>fields));
});
test('search does not mutate columns, exact and case-insensitive',()=>{
 const rows=D.headerInventory(['ID','id','age'],new Map([[3,{definition:'Age in years',usageNotes:''}]]));
 assert.equal(D.filterRows(rows,{query:'ID',mode:'exact'}).length,2);assert.equal(D.filterRows(rows,{query:'ID',mode:'exact',caseSensitive:true}).length,1);assert.equal(D.filterRows(rows,{query:'years',scope:'definition'}).length,1);assert.throws(()=>D.filterRows(rows,{query:'x',mode:'regex'}));
});
test('Build 50 Unicode identity, optional project and exact verified context',async()=>{
 assert.equal(D.certifierId('  Analyste Élodie  '),'Analyste Élodie');
 assert.equal(D.projectId('  Projet α  '),'Projet α');assert.equal(D.projectId('   '),'');
 assert.equal(D.projectId('界'.repeat(150)),'界'.repeat(150));
 assert.throws(()=>D.projectId('界'.repeat(151)));assert.throws(()=>D.projectId('Project\u202eA'));assert.throws(()=>D.certifierId('界'.repeat(7)));
 const env=D.environment({},{}),old=D.certificateFields('Analyst001',env),fresh=D.certificateFields('Analyst001',env,'Projet α');
 assert.equal('projectId' in old,false);assert.equal(fresh.projectId,'Projet α');assert.equal(D.certificateFields('Analyst001',env,'').projectId,'');
 const n='__DS__CERT__20261220T230000000Z__12345678-1234-4123-8123-123456789abc.html',bytes=new TextEncoder().encode('certificate'),hash=await D.sha256(bytes),active=D.sessionRecord(n,hash,fresh);
 assert.equal((await D.verifiedSession(active,null,'cert',async()=>bytes,()=>fresh)).projectId,'Projet α');
 await assert.rejects(D.verifiedSession(active,null,'cert',async()=>bytes,()=>old),/context differs/);
 assert(!D.receiptEvidence(active,{}).includes('PROJECT_ID'));
});
