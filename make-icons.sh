set -eu
mkdir -p icons app/engine/browser/chrome/icons/default
for i in 16 24 32 48 64 128 256; do inkscape src/luna.svg -w $i -o icons/$i.png; done
convert icons/{16,24,32,48,64,128,256}.png luna.ico
cp luna.ico app/engine/browser/chrome/icons/default/main-window.ico
x86_64-w64-mingw32-windres --preprocessor=x86_64-w64-mingw32-gcc-posix --preprocessor-arg=-E --preprocessor-arg=-xc luna.rc -O coff -o icon.o
