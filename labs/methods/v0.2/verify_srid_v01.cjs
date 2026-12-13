'use strict';
// Verify the complete canonical DS Base64 zero-based RID stream independently.
const fs=require('node:fs');
const crypto=require('node:crypto');
const alphabet=Buffer.from('ABCDFGHIJKLMNOPQRSTUVWXYZabcdfghijklmnopqrstuvwxyz!@#$%^&*(){}[]','ascii');
const [file,rowsText,report]=process.argv.slice(2);
const rows=Number(rowsText);
if(!file||!report||!Number.isSafeInteger(rows)||rows<1||alphabet.length!==64)throw Error('Invalid SRID parameters');
let width=1;while(64**width<rows)width++;
const header=Buffer.from('\uFEFFN='+rows+'\n','utf8');
const fd=fs.openSync(file,'r');
const hash=crypto.createHash('sha256');
const stride=width+1, batch=65536;
let position=0;
function compare(expected){const actual=Buffer.allocUnsafe(expected.length);let got=0;while(got<actual.length){const n=fs.readSync(fd,actual,got,actual.length-got,position+got);if(!n)throw Error('Truncated SRID at byte '+(position+got));got+=n;}if(!actual.equals(expected))throw Error('SRID content mismatch in block at byte '+position);hash.update(actual);position+=got;}
try{
 if(fs.fstatSync(fd).size!==header.length+rows*stride)throw Error('SRID length mismatch');
 compare(header);
 const digits=new Uint8Array(width);
 for(let base=0;base<rows;base+=batch){const count=Math.min(batch,rows-base);const expected=Buffer.allocUnsafe(count*stride);let p=0;
  for(let r=0;r<count;r++){for(let i=0;i<width;i++)expected[p++]=alphabet[digits[i]];expected[p++]=10;for(let i=width-1;i>=0;i--){if(++digits[i]<64)break;digits[i]=0;}}
  compare(expected);
 }
 if(fs.fstatSync(fd).size!==position)throw Error('SRID size changed');
 const result={status:'PASS',rows,width,bytes:position,sha256:hash.digest('hex'),policy:'Exact UTF-8 BOM, N header, zero-based fixed-width DS Base64 sequential IDs, LF, and EOF; every byte compared',alphabet:alphabet.toString('ascii')};
 fs.writeFileSync(report,JSON.stringify(result,null,2),{flag:'wx'});console.log('SRID independently verified: '+rows+' rows');
}finally{fs.closeSync(fd);}
