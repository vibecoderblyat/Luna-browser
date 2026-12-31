from pathlib import Path
from zipfile import ZipFile
root=Path(__file__).resolve().parent
dest=root/'src/main/assets/ubo'
with ZipFile(root/'ublock-origin-1.78.2.xpi') as z:
    for name in z.namelist():
        if not name.startswith('META-INF/'):
            z.extract(name,dest)
print('uBlock Origin 1.78.2 OK')
