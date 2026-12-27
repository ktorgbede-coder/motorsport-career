# python3 visitor.py ../../site 8201 .glb .bin: serves the game but refuses the kinds of file named (or single files), as claude.ai does for visitors
import http.server,sys
root,port,block=sys.argv[1],int(sys.argv[2]),sys.argv[3:]
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a):super().__init__(*a,directory=root)
    def log_message(s,*a):pass
    def do_GET(s):
        if any(s.path.split('?')[0].endswith(b) for b in block):s.send_error(404);return
        super().do_GET()
http.server.ThreadingHTTPServer(('',port),H).serve_forever()
