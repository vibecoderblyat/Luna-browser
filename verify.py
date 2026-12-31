import zipfile,io,subprocess,pathlib
from pathlib import Path
with zipfile.ZipFile('app/engine/browser/omni.ja') as z:
 assert z.testzip()==None
 assert z.comment==b'Luna-3.1.1-windows-ui'
 start='chrome/browser/content/browser/'
 main=z.read(start+'browser.xhtml')
 for text in [b'luna311.js',b'luna311.css',b'Luna 3.1.1',b'luna-panel']:assert text in main
 data=z.read(start+'luna311.js')
 assert b'test.second' not in data
 Path('out.js').write_bytes(data)
 subprocess.run(['node','check.cjs','out.js'],check=True)
