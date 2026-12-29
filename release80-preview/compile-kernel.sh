#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
rustc --version
rustc --edition=2021 --target wasm32-unknown-unknown -C opt-level=3 -C panic=abort -C strip=symbols --crate-type=cdylib release80-preview/kernel/sample.rs -o /tmp/ds80-sample.wasm
python - <<'PY'
from pathlib import Path
import base64,hashlib,re
d=Path('candidate/cp042-build80-random-sampling')
b=Path('/tmp/ds80-sample.wasm').read_bytes()
p=d/'mask-ui.js';t=p.read_text()
t,n=re.subn(r'const DS80_WASM_B64="[^"]*";',lambda _: 'const DS80_WASM_B64="'+base64.b64encode(b).decode()+'";',t);assert n==1
t,n=re.subn(r'const DS80_WASM_SHA="[^"]*";',lambda _: 'const DS80_WASM_SHA="'+hashlib.sha256(b).hexdigest()+'";',t);assert n==1
p.write_text(t)
p=d/'index.html';t=p.read_text()
t,n=re.subn(r'\["mask-ui\.js","[a-f0-9]{64}"\]',lambda _: '["mask-ui.js","'+hashlib.sha256((d/'mask-ui.js').read_bytes()).hexdigest()+'"]',t);assert n==1
p.write_text(t)
print('Random sampling Rust/WASM SHA-256',hashlib.sha256(b).hexdigest(), 'bytes',len(b))
print('DS80_COMPILED_WASM_BASE64='+base64.b64encode(b).decode())
PY
