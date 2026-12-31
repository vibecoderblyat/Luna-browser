# Luna 3

Изменения Firefox и код Luna доступны на условиях MPL 2.0.
https://www.mozilla.org/MPL/2.0/

Сборка для Windows x64 на Linux с Rust 1.101, Python 3, Node, npm, Inkscape,
ImageMagick и MinGW-w64 (команды x86_64-w64-mingw32-gcc-posix и windres).

1. Распакуйте официальную русскую сборку Firefox ESR 153.9.0 из
   https://archive.mozilla.org/pub/firefox/releases/153.9.0esr/win64/ru/
   через 7-Zip. Скопируйте содержимое core в app/engine.
2. Создайте original и скопируйте app/engine/browser/omni.ja в original/win.ja.
   Для повторной сборки с изменённой базой уберите старую папку extract-win.
3. Поместите оригинальный XPI uBlock Origin 1.78.2 из https://addons.mozilla.org/firefox/addon/ublock-origin/versions/
   в app/engine/distribution/extensions/uBlock0@raymondhill.net.xpi.
4. Выполните в каталоге с этим файлом

```sh
rustup target add x86_64-pc-windows-gnu wasm32-unknown-unknown
npm ci
bash make-icons.sh
bash compile.sh
python3 patch.py win
```

Запускаемый файл находится в app/Luna.exe. main.rs управляет процессом
и профилями. settings.rs компилируется в WebAssembly, затем wasm2js
генерирует код для системного интерфейса Gecko. ui.js связывает его с
Firefox и сохраняет состояние в luna.layout. patch.py встраивает интерфейс
и брендинг в архив ресурсов. Код теста не включается в выпуск.

Для тестирования Linux распакуйте соответствующую версию Firefox в engine,
поместите исходный browser/omni.ja в original/linux.ja и XPI в каталог
distribution/extensions движка. Выполните python3 patch.py linux test,
затем python3 bench.py. Используется временный тестовый профиль, HTTP-сервер
на 127.0.0.1:18761 и шесть тестовых страниц по 32 МиБ. Измеряется PSS группы
процессов в МиБ. Тест меняет метки времени вкладок для имитации простоя.
Для обычной версии выполните python3 patch.py linux без аргумента test.
