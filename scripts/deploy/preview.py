"""Preview the production /tools/ artifact without replacing the IPv4 main site."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import socket

from storage import ROOT


class PreviewServer(ThreadingHTTPServer):
    address_family = socket.AF_INET6
    request_queue_size = 128


class Handler(SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, format, *args):
        if len(args) > 1 and str(args[1]).startswith(('4', '5')):
            super().log_message(format, *args)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8787)
    args = parser.parse_args()
    root = ROOT / 'output/preview'
    root.mkdir(parents=True, exist_ok=True)
    mount = root / 'tools'
    if not mount.exists():
        mount.symlink_to(ROOT / 'dist', target_is_directory=True)
    with PreviewServer(('::1', args.port), partial(Handler, directory=str(root))) as server:
        print(f'Production preview: http://localhost:{args.port}/tools/ (IPv6 only)', flush=True)
        server.serve_forever()
