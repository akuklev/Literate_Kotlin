#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
repo=$(cd ../../.. && pwd)
export PYTHONPATH="$repo${PYTHONPATH:+:$PYTHONPATH}"
python=${PYTHON:-python3}
if [[ ${1:-} == --paper ]]; then exec "$python" paper.py; fi
source kotlin-env.sh
mkdir -p build/kotlin
sources=(../OneDimSchroedinger.lkt ../modules/*.lkt)
"$python" -m literate_kotlin.cli --jvm-records --extract-only -o build/kotlin "${sources[@]}"
kotlin=()
for source in "${sources[@]}"; do
  name=${source##*/}
  kotlin+=("build/kotlin/${name%.lkt}.kt")
done
compiler="$KOTLIN_HOME/bin/kotlinc-js"
stdlib="$KOTLIN_HOME/lib/kotlin-stdlib-js.klib"
"$compiler" -Xir-produce-klib-file -Xir-module-name=examples.schroedinger -target es2015 \
  -libraries "$stdlib" -ir-output-dir "$PWD/build/klib" -ir-output-name solver \
  "${kotlin[@]}" Browser.kt Canvas.kt Axes.kt PlotWords.kt QuantumPort.kt OrbitalPort.kt NumericalKernels.kt
"$compiler" -Xir-produce-js -Xir-module-name=examples.schroedinger -Xir-dce \
  -Xinclude="$PWD/build/klib/solver.klib" -libraries "$stdlib" -target es2015 \
  -module-kind es -main noCall -ir-output-dir "$PWD/build/js" -ir-output-name solver
node --input-type=module -e 'import {readFileSync,writeFileSync} from "node:fs";
  const bytes = readFileSync("wasm/quantum.wasm").toString("base64");
  writeFileSync("build/js/kernel-bytes.mjs", "export default " + JSON.stringify(bytes) + ";\n");'
node bundle.mjs "$KOTLIN_HOME"
