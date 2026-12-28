#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
export PYTHONPATH="$(cd ../../.. && pwd)${PYTHONPATH:+:$PYTHONPATH}"
python=${PYTHON:-python3}
sourcefile=../BichromaticLattice.lkt
if [[ ${1:-} == --paper ]]; then
  "$python" -m literate_kotlin.cli --jvm-records -o build/paper "$sourcefile"
  "$python" -m literate_kotlin.cli --source-pdf -o build/listing "$sourcefile"
  cp build/paper/BichromaticLattice.pdf ../
  cp build/listing/BichromaticLattice-source.pdf ../BichromaticLattice.listing.pdf
  exit
fi
source kotlin-env.sh
"$python" -m literate_kotlin.cli --jvm-records --extract-only -o build/kotlin "$sourcefile"
compiler="$KOTLIN_HOME/bin/kotlinc-js"
stdlib="$KOTLIN_HOME/lib/kotlin-stdlib-js.klib"
common=(-Xir-module-name=examples.bichromatic -target es2015 -libraries "$stdlib" -ir-output-name solver)
"$compiler" "${common[@]}" -Xir-produce-klib-file -ir-output-dir "$PWD/build/klib" \
  build/kotlin/BichromaticLattice.kt HarperPort.kt
"$compiler" "${common[@]}" -Xir-produce-js -Xir-dce -Xinclude="$PWD/build/klib/solver.klib" \
  -module-kind es -main noCall -ir-output-dir "$PWD/build/js"
node bundle.mjs "$KOTLIN_HOME"
