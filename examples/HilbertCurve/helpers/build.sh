#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
repo=$(cd ../../.. && pwd)
python=${PYTHON:-python3}
if [[ -z ${KOTLIN_HOME:-} ]]; then
  if compiler=$(command -v kotlinc-js); then
    KOTLIN_HOME=$("$python" -c 'from pathlib import Path; import sys; print(Path(sys.argv[1]).resolve().parents[1])' "$compiler")
  else
    for idea in "$HOME/Applications/IntelliJ IDEA.app/Contents" "/Applications/IntelliJ IDEA.app/Contents"; do
      if [[ -x "$idea/plugins/Kotlin/kotlinc/bin/kotlinc-js" ]]; then
        KOTLIN_HOME="$idea/plugins/Kotlin/kotlinc"
        export JAVA_HOME=${JAVA_HOME:-"$idea/jbr/Contents/Home"}
        break
      fi
    done
  fi
fi
: "${KOTLIN_HOME:?Set KOTLIN_HOME to a Kotlin/JS compiler distribution}"
compiler="$KOTLIN_HOME/bin/kotlinc-js"
stdlib="$KOTLIN_HOME/lib/kotlin-stdlib-js.klib"

export PYTHONPATH="$repo${PYTHONPATH:+:$PYTHONPATH}"
mkdir -p build/paper
"$python" -m literate_kotlin.cli --jvm-records -o build/paper ../hilbertCurve.lkt
read -r _ widget_module _ < ../hilbertCurve.lkt
"$compiler" -Xir-produce-klib-file -Xir-module-name="$widget_module" -target es2015 -libraries "$stdlib" \
  -ir-output-dir "$PWD/build/klib" -ir-output-name hilbert \
  build/paper/hilbertCurve.kt Drawing.kt Layout.kt Nat.kt Svg.kt
"$compiler" -Xir-produce-js -Xir-module-name="$widget_module" -Xir-dce -Xinclude="$PWD/build/klib/hilbert.klib" \
  -libraries "$stdlib" -target es2015 -module-kind es -main noCall \
  -ir-output-dir "$PWD/build/js" -ir-output-name hilbert
node bundle.mjs "$KOTLIN_HOME"
"$python" -m literate_kotlin.cli --source-pdf -o build/paper ../hilbertCurve.lkt
cp build/paper/hilbertCurve.pdf ../hilbertCurve.pdf
cp build/paper/hilbertCurve-source.pdf ../hilbertCurve.listing.pdf
cp build/hilbertCurve.html ../hilbertCurve.html
