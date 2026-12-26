#!/bin/sh
# Builds web/pkg. Needs the wasm32-unknown-unknown target, wasm-bindgen-cli
# 0.2.131 and `bun install` (for wasm-opt).
set -eu
cd "$(dirname "$0")"
cargo build --release --target wasm32-unknown-unknown
rm -rf web/pkg
wasm-bindgen --target web --out-dir web/pkg target/wasm32-unknown-unknown/release/krilla_wasm.wasm
cp web/pkg/krilla_wasm_bg.wasm target/before-wasm-opt.wasm
# -O3, not -Oz: see REPORT.md for the size and speed of both.
./node_modules/.bin/wasm-opt -O3 --strip-debug --strip-producers \
  target/before-wasm-opt.wasm -o web/pkg/krilla_wasm_bg.wasm
