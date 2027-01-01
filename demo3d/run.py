"""Run the FireLens review build on loopback only."""
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, unquote
import mimetypes, webbrowser, threading
root = Path(__file__).resolve().parents[1]
public = root / "public"
class Review(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.headers.get("Host") not in ("127.0.0.1:3000", "localhost:3000"):
            return self.send_error(403)
        route = unquote(urlsplit(self.path).path)
        if route in ("/", "/START.html"):
            path = root / "START.html"
        elif route == "/google3d":
            path = root / "demo3d/view.html"
        elif route.startswith("/public/"):
            path = (root / route[1:]).resolve()
            if public not in path.parents or not path.is_file():
                return self.send_error(404)
        else:
            return self.send_error(404)
        body = path.read_bytes()
        if path == public / "earthMap.js":
            hook = b"info.querySelector('button').onclick=()=>{"
            assert body.count(hook)==1
            body = body.replace(hook,(root / "demo3d/link.js").read_bytes()+b"\n  "+hook)
        self.send_response(200)
        self.send_header("Content-Type",mimetypes.guess_type(path.name)[0] or "application/octet-stream")
        self.send_header("Content-Length",str(len(body)))
        self.send_header("Cache-Control","no-store")
        self.end_headers()
        self.wfile.write(body)
if __name__=="__main__":
    server=ThreadingHTTPServer(("127.0.0.1",3000), Review)
    url="http://127.0.0.1:3000/"
    print("FireLens review build",url,flush=True)
    threading.Timer(.5,webbrowser.open,args=[url]).start()
    server.serve_forever()
