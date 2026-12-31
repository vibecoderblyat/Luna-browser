import os,time,subprocess,pathlib,threading,http.server,json
class Web(http.server.BaseHTTPRequestHandler):
 def do_GET(self):
  print("GET",self.path,flush=True);self.send_response(200);self.send_header('Content-type','text/html');self.end_headers()
  self.wfile.write(b'<title>Loading</title><script>window.block=new Uint8Array(32*1024*1024);block.fill(23);document.title="Luna test "+location.pathname</script>')
 def log_message(self,*a):pass
server=http.server.HTTPServer(('127.0.0.1',18761),Web)
threading.Thread(target=server.serve_forever,daemon=True).start()
P=pathlib.Path
home=P('bench'+str(time.time_ns())).absolute();home.mkdir(exist_ok=True)
profile=home/'Luna3/Personal';profile.mkdir(parents=True,exist_ok=True)
(profile/'prefs.js').write_text(P('src/initial.js').read_text()+'\nuser_pref("browser.dom.window.dump.enabled",true);\n')
out=profile/'bench.txt'
proc=subprocess.Popen(['engine/firefox','-headless','-no-remote','-profile',str(profile)],env=dict(os.environ,HOME=str(home)),stdout=open('benchlog','w'),stderr=subprocess.STDOUT,start_new_session=True)
try:
 prev=''
 for x in range(220):
  time.sleep(.5)
  if not out.exists(): continue
  new=out.read_text()
  if new!=prev:
   prev=new;print(new,flush=True)
   if 'returned' in new or 'error' in new:break
  total=0
  for d in P('/proc').glob('[0-9]*'):
   try:
    if os.getpgid(int(d.name))==proc.pid:total+=int((d/'smaps_rollup').read_text().split('Pss:')[1].split()[0])
   except: pass
  print(round(total/1024,1),flush=True)
finally:proc.terminate();proc.wait(timeout=10)
