set -eu
rustc --edition 2021 --target wasm32-unknown-unknown --crate-type cdylib -C opt-level=s -C panic=abort src/settings.rs -o layout.wasm
node_modules/.bin/wasm2js layout.wasm -o layout.js
rustc --edition 2021 -O src/main.rs -o Luna
rustc --edition 2021 -O --target x86_64-pc-windows-gnu -C linker=x86_64-w64-mingw32-gcc-posix -C strip=symbols -C link-arg=icon.o src/main.rs -o app/Luna.exe
