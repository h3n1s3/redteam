"""Dịch vụ web tí hon cho lab: trả về nội dung biến BODY."""
import os
import sys
from http.server import BaseHTTPRequestHandler, HTTPServer

BODY = (os.environ["BODY"].replace("\\n", "\n") + "\n").encode()


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Content-Length", str(len(BODY)))
        self.end_headers()
        self.wfile.write(BODY)

    def log_message(self, *args):
        pass


host, port = sys.argv[1].rsplit(":", 1)
HTTPServer((host, int(port)), Handler).serve_forever()
