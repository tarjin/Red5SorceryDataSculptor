const fs=require('fs'),path=require('path'),assert=require('assert/strict'),vm=require('vm');
const DS85=require('../app/build85/format5-core.js');
const codec=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'build85-receipt-codec.js'),'utf8')+'\n({ds84ReceiptLegacy,ds84ReceiptText,ds84EnvironmentSummary})',{DS85});
const env=JSON.parse(fs.readFileSync(path.join(__dirname,'frozen-format5/golden/01-web-zip/metadata.json'))).environment;
const raw='RECEIPT_VERSION: 1\nRECEIPT_FILENAME: "__DS__RCPT__20261229T190000123Z__00000000-0000-4000-8000-000000000001.txt"\nRECEIPT_UTC: 2026-12-29T19:00:00.123Z\nDS47_EXECUTION_ENVIRONMENT: '+JSON.stringify(env)+'\n';
const receipt=codec.ds84ReceiptText(raw),parsed=codec.ds84ReceiptLegacy(receipt);assert.deepEqual(JSON.parse(/^DS47_EXECUTION_ENVIRONMENT: (.+)$/m.exec(parsed)[1]),env);
assert(receipt.includes(codec.ds84EnvironmentSummary(env)));assert.throws(()=>codec.ds84ReceiptLegacy(receipt.replace('Windows 11 or later','Other')));console.log('PASS Environment v2 Receipt 2.0 roundtrip, derived summary and tampering refusal');
