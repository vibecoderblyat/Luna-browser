from pathlib import Path as P
from zipfile import ZipFile,ZIP_DEFLATED
import subprocess,sys,re,shutil,zlib,struct
os=sys.argv[1]
src=P('src')
base=P('app/engine' if os=='win' else 'engine')
folder=P('extract-'+os)
if not folder.exists():
 folder.mkdir()
 # Mozilla optimized ZIP stores its central directory before file data.
 raw=P('original/'+os+'.ja').read_bytes()
 off=4
 while raw[off:off+4]==b'PK\x01\x02':
  crc,size,plain,n,e,c=struct.unpack_from('<IIIHHH',raw,off+16)
  pos=struct.unpack_from('<I',raw,off+42)[0]
  method=struct.unpack_from('<H',raw,off+10)[0]
  filename=raw[off+46:off+46+n].decode()
  target=folder/filename
  assert folder.resolve() in target.resolve().parents
  start=pos+30+sum(struct.unpack_from('<HH',raw,pos+26))
  data=raw[start:start+size]
  if method==8:data=zlib.decompress(data,-15)
  assert len(data)==plain and zlib.crc32(data)==crc
  if not filename.endswith('/'):
   target.parent.mkdir(exist_ok=True,parents=True)
   target.write_bytes(data)
  off+=46+n+e+c
 assert off>4
browser='chrome/browser/content/browser/'
brand='chrome/browser/content/branding/'
js='(()=>{\n'+P('layout.js').read_text().split('export var')[0]+'const {change,enabled,height,radius,tab_action,sleep_ready}=retasmFunc;\n'+(src/'ui.js').read_text()+'\n})();'
js=js.replace('/*OPTIONS*/',(src/'options.js').read_text())
if 'test' in sys.argv: js=js.replace('/*TEST*/',(src/'test.js').read_text())
logo=(src/'luna.svg').read_bytes()
word=b'<svg xmlns="http://www.w3.org/2000/svg" width="172" height="62" viewBox="0 0 172 62"><text x="0" y="51" font-family="sans-serif" font-weight="700" font-size="58" fill="#9981ec">Luna</text></svg>'
with ZipFile(base/'browser/omni.ja','w',ZIP_DEFLATED,compresslevel=2) as z:
 for p in folder.rglob('*'):
  if not p.is_file():continue
  name=p.relative_to(folder).as_posix()
  data=p.read_bytes()
  if name.endswith(('/branding/brand.ftl','/branding/brand.properties')):
   data=b'\n'.join(l.replace(b'Mozilla Firefox',b'Luna').replace(b'Firefox',b'Luna') if l.startswith((b'-brand-',b'brand')) else l for l in data.split(b'\n'))
  if name==browser+'browser.xhtml':
   data=data.replace(b'</head>',b'<link rel="stylesheet" href="chrome://browser/content/luna311.css"/><script src="chrome://browser/content/luna311.js"></script></head>').replace(b'<toolbaritem id="PanelUI-button"',b'<toolbarbutton id="luna-button" label="Luna 3.1.1" tooltiptext="Luna 3.1.1 (Ctrl+Shift+Y)" removable="false"/><toolbaritem id="PanelUI-button"').replace(b'<popupset id="mainPopupSet">',b'<popupset id="mainPopupSet"><panel id="luna-panel" type="arrow" orient="vertical"><html:div id="luna-box"/></panel>')
   assert b'luna-button' in data and b'luna311.js' in data
  if name.endswith('/activity-stream.css'):data+=b'\n'+(src/'home.css').read_bytes()
  if name.startswith(brand):
   match=re.search(r'icon(\d+).png$',name)
   if match:data=P('icons/'+match[1]+'.png').read_bytes()
   if name.endswith('wordmark.svg'):data=word
   if name.endswith('about-logo.svg'):data=logo
   if name.endswith(('about-logo.png','about-logo@2x.png')):data=P('icons/256.png').read_bytes()
  z.writestr(name,data)
 z.writestr(browser+'luna311.js',js)
 z.writestr(browser+'luna311.css',(src/'ui.css').read_bytes())
 z.comment=b'Luna-3.1.1-linux64-ui'
