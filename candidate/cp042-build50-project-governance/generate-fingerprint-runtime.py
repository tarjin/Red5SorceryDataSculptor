#!/usr/bin/env python3
"""Pack the exact qualified private DS-FINGERPRINT host and WASM in a classic runtime."""
from pathlib import Path
import hashlib,base64,sys
here=Path(__file__).resolve().parent
private=Path(sys.argv[1])
wasm=(private/'fingerprint.wasm').read_bytes()
want='79018d9f950f7aaf64035a333b80e4252f98ec06064971bd4bfdec0493495b3c'
assert hashlib.sha256(wasm).hexdigest()==want, 'unexpected fingerprint WASM bytes'
core=(private/'fingerprint.mjs').read_text()
ui=(private/'fingerprint-ui.mjs').read_text()
assert core.count('export ')==4
core=core.replace('export ', '')
anchor='import {createRustHasher, listSuitcaseFiles, fingerprintSelected} from "./fingerprint.mjs";'
assert ui.count(anchor)==1 and ui.count('export function mountFingerprintPanel')==1
ui=ui.replace(anchor,'').replace('export function mountFingerprintPanel','function mountFingerprintPanel')
host='''/* Build 48: exact banked Rust/WASM payload and host, classic runtime adapter. */
(function installDS48Fingerprint(){
"use strict";
'''
out=host+core+'\n'+ui+'\nconst wasmBase64="'+base64.b64encode(wasm).decode()+'";\nconst wasmSha256="'+want+'";\n'+(here/'fingerprint-adapter.js').read_text()+'\n})();\n'
(here/'fingerprint-runtime.js').write_text(out)
