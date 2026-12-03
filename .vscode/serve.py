"""Serves the portfolio at http://127.0.0.1:5500 for VS Code's Run button.

Works like `python -m http.server`, but tells the browser not to keep old
copies of files, so a normal refresh always shows your latest changes.
"""
import functools
import http.server
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 5500


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


handler = functools.partial(NoCacheHandler, directory=str(ROOT))
with http.server.ThreadingHTTPServer(('127.0.0.1', PORT), handler) as server:
    # VS Code waits for this line before opening the browser (see tasks.json)
    print(f'Serving HTTP on 127.0.0.1 port {PORT} (http://127.0.0.1:{PORT}/) ...', flush=True)
    server.serve_forever()
