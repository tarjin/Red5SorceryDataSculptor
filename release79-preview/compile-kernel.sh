#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
rustc --version
rustc --edition=2021 --target wasm32-unknown-unknown -C opt-level=3 -C target-feature=+simd128 -C panic=abort -C strip=symbols --crate-type=cdylib release79-preview/kernel/full_source.rs -o /tmp/ds79-full-source.wasm
python - <<'PY'
from pathlib import Path
import base64,hashlib,re
d=Path('candidate/cp042-build79-full-source-csv')
b=Path('/tmp/ds79-full-source.wasm').read_bytes()
p=d/'build-csv-ui.js';t=p.read_text()
t=re.sub(r'const DS79_WASM_B64="[^"]*";',lambda _: 'const DS79_WASM_B64="'+base64.b64encode(b).decode()+'";',t)
t=re.sub(r'const DS79_WASM_SHA="[^"]*";',lambda _: 'const DS79_WASM_SHA="'+hashlib.sha256(b).hexdigest()+'";',t)
p.write_text(t)
p=d/'index.html';t=p.read_text()
t=re.sub(r'\["build-csv-ui\.js","[a-f0-9]{64}"\]',lambda _: '["build-csv-ui.js","'+hashlib.sha256((d/'build-csv-ui.js').read_bytes()).hexdigest()+'"]',t)
p.write_text(t)
print('Rust/WASM SHA-256',hashlib.sha256(b).hexdigest(), 'bytes',len(b))
print('DS79_COMPILED_WASM_BASE64='+base64.b64encode(b).decode())
PY
