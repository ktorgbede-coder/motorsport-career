import http.server,functools
class S(http.server.ThreadingHTTPServer):request_queue_size=128
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def end_headers(s):s.send_header('Cache-Control','no-store');super().end_headers()
S(('',8124),functools.partial(H,directory='/home/user/game')).serve_forever()
