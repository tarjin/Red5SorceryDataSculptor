#!/usr/bin/env bash
set -euo pipefail
target=${1:?disposable staging directory required}
mkdir -p "$target/tests"
cp -a app candidate "$target/"
cp release86-preview/index.html "$target/app/index.html"
cp -a release86-preview/build86 "$target/app/"
cp release86-preview/*.cjs release86-preview/fixture-format5.json release86-preview/build86-receipt-codec.js "$target/tests/"
python3 - "$target" <<'PYZIP'
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED,ZipInfo
import sys
docs=Path(sys.argv[1])/'app/docs'
for f in (docs/'examples').glob('*.dsworkflow'):
    f.write_text(f.read_text().replace("Example Analyst","ExampleAnalyst"))
zip_path=docs/'HOW-TO-EXAMPLES.zip'
with ZipFile(zip_path,'w') as out:
    for f in sorted((docs/'examples').iterdir()):
        z=ZipInfo(f.name,(2026,12,29,0,0,0));z.compress_type=ZIP_DEFLATED
        out.writestr(z,f.read_bytes())
PYZIP
