В этом каталоге распакуйте русскую версию Firefox ESR 153.9.0 для Linux
x86-64 в engine, скопируйте engine/browser/omni.ja в original/linux.ja.
Скопируйте uBlock Origin 1.78.2 в engine/distribution/extensions/uBlock0@raymondhill.net.xpi.
Нужны Node, Rust, Python 3 и Binaryen. Для сборки выполните в bash

    rustc --edition 2021 -O -C strip=symbols src/main.rs -o Luna
    rustup target add wasm32-unknown-unknown
    rustc --edition 2021 --target wasm32-unknown-unknown --crate-type cdylib -C opt-level=s -C panic=abort src/settings.rs -o layout.wasm
    npx --package=binaryen@134.0.0 wasm2js layout.wasm -o layout.js
    python3 patch.py linux
    for i in 16 32 48 64 128; do cp icons/$i.png engine/browser/chrome/icons/default/default$i.png; done
