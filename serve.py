"""Servidor local do Estúdio de vídeo. Só atende este computador."""
import json, os, re, sys, shutil, mimetypes, unicodedata
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import unquote, urlsplit, parse_qs

BASE = os.path.dirname(os.path.abspath(__file__))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8795
DIRS = {'midias': 'midias', 'exportados': 'exportados', 'app': 'app'}
TIPOS = ('.mp4', '.mov', '.m4v', '.webm', '.mp3', '.wav', '.m4a', '.aac', '.ogg', '.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif')
mimetypes.add_type('font/woff2', '.woff2'); mimetypes.add_type('video/mp4', '.m4v'); mimetypes.add_type('video/mp4', '.mov')

def limpo(n):
    n = unicodedata.normalize('NFC', unquote(n)).replace('\\', '/').split('/')[-1]
    n = re.sub(r'[^\w .()\-]', '_', n).strip(' .')
    return n[:120] or 'sem-nome'

def livre(pasta, nome):
    a, e = os.path.splitext(nome); i = 2; n = nome
    while os.path.exists(os.path.join(pasta, n)):
        n = f'{a} {i}{e}'; i += 1
    return n

class H(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(self, *a): pass
    def ok_host(self):
        return self.headers.get('Host', '') in (f'localhost:{PORT}', f'127.0.0.1:{PORT}')
    def js(self, o, code=200):
        b = json.dumps(o, ensure_ascii=False).encode()
        self.send_response(code); self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(b))); self.send_header('Cache-Control', 'no-store'); self.end_headers(); self.wfile.write(b)
    def proj(self, n): return os.path.join(BASE, 'projetos', limpo(n) + '.json')
    def do_GET(self):
        if not self.ok_host(): return self.js({'erro': 'origem'}, 403)
        p = unquote(urlsplit(self.path).path)
        if p == '/api/estado':
            def ls(d):
                r = []
                for f in os.listdir(os.path.join(BASE, d)):
                    if f.startswith('.') or not f.lower().endswith(TIPOS): continue
                    s = os.stat(os.path.join(BASE, d, f)); r.append({'nome': f, 'src': f'/{d}/{f}', 'tam': s.st_size, 'em': s.st_mtime})
                return sorted(r, key=lambda x: -x['em'])
            pj = [f[:-5] for f in os.listdir(os.path.join(BASE, 'projetos')) if f.endswith('.json')]
            pj.sort(key=lambda n: -os.stat(self.proj(n)).st_mtime)
            return self.js({'midias': ls('midias'), 'exportados': ls('exportados'), 'projetos': pj})
        if p.startswith('/api/projeto/'):
            f = self.proj(p[13:])
            if not os.path.exists(f): return self.js({'rev': None}, 404)
            rev = str(os.stat(f).st_mtime_ns)
            if parse_qs(urlsplit(self.path).query).get('rev', [''])[0] == rev: return self.js({'rev': rev, 'igual': True})
            try: return self.js({'rev': rev, 'dados': json.load(open(f, encoding='utf-8'))})
            except ValueError: return self.js({'erro': 'gravando'}, 503)
        if p == '/': p = '/app/index.html'
        partes = p.strip('/').split('/')
        if partes[0] not in DIRS: return self.js({'erro': 'nada aqui'}, 404)
        f = os.path.realpath(os.path.join(BASE, *partes))
        raiz = os.path.join(BASE, partes[0]) + os.sep
        # atalhos dentro de midias podem apontar para vídeos fora da pasta
        if '..' in partes or not os.path.isfile(f) or (partes[0] != 'midias' and not f.startswith(raiz)): return self.js({'erro': 'nada aqui'}, 404)
        tam = os.path.getsize(f); a, b = 0, tam - 1; m = re.match(r'bytes=(\d*)-(\d*)$', self.headers.get('Range', ''))
        if m and (m[1] or m[2]):
            if m[1]: a = int(m[1]); b = min(int(m[2]), b) if m[2] else b
            else: a = max(0, tam - int(m[2]))
            if a > b:
                self.send_response(416); self.send_header('Content-Range', f'bytes */{tam}'); self.send_header('Content-Length', '0'); self.end_headers(); return
            self.send_response(206); self.send_header('Content-Range', f'bytes {a}-{b}/{tam}')
        else: self.send_response(200)
        t = mimetypes.guess_type(f)[0] or 'application/octet-stream'
        self.send_header('Content-Type', t + ('; charset=utf-8' if t.startswith('text') or 'javascript' in t else ''))
        self.send_header('Accept-Ranges', 'bytes'); self.send_header('Content-Length', str(b - a + 1))
        self.send_header('Cache-Control', 'no-cache' if partes[0] == 'app' else 'private, max-age=60'); self.end_headers()
        try:
            with open(f, 'rb') as h:
                h.seek(a); falta = b - a + 1
                while falta > 0:
                    d = h.read(min(262144, falta))
                    if not d: break
                    self.wfile.write(d); falta -= len(d)
        except (BrokenPipeError, ConnectionResetError): self.close_connection = True
    def do_PUT(self):
        n = int(self.headers.get('Content-Length', 0))
        # o cabeçalho próprio impede que outro site grave aqui
        if not self.ok_host() or self.headers.get('X-Estudio') != '1':
            self.close_connection = True; return self.js({'erro': 'origem'}, 403)
        u = urlsplit(self.path); p = unquote(u.path)
        if p.startswith('/api/projeto/'):
            corpo = self.rfile.read(n); f = self.proj(p[13:]); base = parse_qs(u.query).get('base', [''])[0]
            atual = str(os.stat(f).st_mtime_ns) if os.path.exists(f) else ''
            if atual != base: return self.js({'erro': 'mudou', 'rev': atual}, 409)
            json.loads(corpo); tmp = f + '.tmp'; open(tmp, 'wb').write(corpo); os.replace(tmp, f)
            return self.js({'rev': str(os.stat(f).st_mtime_ns)})
        for rota, d in (('/api/midia/', 'midias'), ('/api/exportar/', 'exportados')):
            if p.startswith(rota):
                nome = limpo(p[len(rota):])
                if not nome.lower().endswith(TIPOS): self.close_connection = True; return self.js({'erro': 'formato não aceito'}, 415)
                pasta = os.path.join(BASE, d)
                if shutil.disk_usage(pasta).free < n + 2e9: self.close_connection = True; return self.js({'erro': 'pouco espaço no Mac'}, 507)
                nome = livre(pasta, nome); tmp = os.path.join(pasta, '.' + nome + '.parte'); falta = n
                with open(tmp, 'wb') as h:
                    while falta > 0:
                        b = self.rfile.read(min(1 << 20, falta))
                        if not b: break
                        h.write(b); falta -= len(b)
                if falta: os.remove(tmp); return
                os.replace(tmp, os.path.join(pasta, nome)); return self.js({'nome': nome, 'src': f'/{d}/{nome}'})
        self.close_connection = True; self.js({'erro': 'nada aqui'}, 404)

print(f'Estúdio de vídeo em http://localhost:{PORT}', flush=True)
ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever()
