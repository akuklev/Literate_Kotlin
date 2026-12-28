#!/usr/bin/env bash
# Regenerate the small, checked-in offline module using Clang/LLVM and wasm-ld.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p ../build/wasm
"${WASM_CC:-clang}" --target=wasm32-unknown-unknown -O3 -msimd128 -ffp-contract=off \
  -ffreestanding -fno-builtin -c quantum.c -o ../build/wasm/quantum.o
"${WASM_LD:-wasm-ld}" --no-entry --strip-all --export=__heap_base \
  --export=fft_plan --export=fft_run --export=coulomb_overlaps --export=project_beam \
  ../build/wasm/quantum.o -o ../build/wasm/quantum.wasm
install -m 644 ../build/wasm/quantum.wasm quantum.wasm
