#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
source kotlin-env.sh
node check-kernels.mjs
node check.mjs "$@"
sources=(build/kotlin/{Potential,WoodsSaxon,Oscillators,Interactions,InteractionSpectrum,InteractionWaves,Steps,Numerov,Propagation,Continuation,SpecialFunctions,Waves,Coulomb}.kt)
"$KOTLIN_HOME/bin/kotlinc" "${sources[@]}" SpecialCheck.kt NumerovCheck.kt ContinuationCheck.kt \
  -include-runtime -d build/solver-check.jar
for suite in SpecialCheck NumerovCheck ContinuationCheck; do
  "${JAVA_HOME:+$JAVA_HOME/bin/}java" -cp build/solver-check.jar "examples.schroedinger.${suite}Kt"
done
(cd build && lualatex -halt-on-error -interaction=batchmode ../check-picture.tex)
