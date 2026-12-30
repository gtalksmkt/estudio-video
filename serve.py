"""Servidor local do Estúdio de vídeo. Só atende este computador."""
import glob, json, os, re, struct, subprocess, sys, shutil, mimetypes, unicodedata, wave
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

def local(src):
    """/midias/x ou /app/marca/x vira caminho real, só dentro dessas pastas"""
    partes = src.strip('/').split('/')
    if '..' in partes or partes[0] not in ('midias', 'app'): return None
    r = os.path.realpath(os.path.join(BASE, *partes))
    if not os.path.isfile(r) or (partes[0] == 'app' and not r.startswith(os.path.join(BASE, 'app') + os.sep)): return None
    return r

def ficha(f):
    """quadros por segundo e canais de som, lidos do próprio arquivo"""
    e = f.lower().rsplit('.', 1)[-1]
    if e == 'wav':
        with wave.open(f) as w: return {'canais': w.getnchannels()}
    if e not in ('mp4', 'mov', 'm4v', 'm4a'): return {}
    r = {'canais': 0}
    with open(f, 'rb') as h:
        def le(x, n): h.seek(x); return h.read(n)
        def caixas(a, b):
            while a + 8 <= b:
                n, t = struct.unpack('>I4s', le(a, 8)); c = 8
                if n == 1: n = struct.unpack('>Q', le(a + 8, 8))[0]; c = 16
                elif n == 0: n = b - a
                if n < c: return
                yield t, a + c, min(a + n, b)
                a += n
        def acha(a, b, *nomes):
            for t, x, y in caixas(a, b):
                if t == nomes[0]: return (x, y) if len(nomes) == 1 else acha(x, y, *nomes[1:])
        moov = acha(0, os.path.getsize(f), b'moov')
        for t, x, y in (caixas(*moov) if moov else ()):
            if t != b'trak': continue
            hd = acha(x, y, b'mdia', b'hdlr'); md = acha(x, y, b'mdia', b'mdhd'); st = acha(x, y, b'mdia', b'minf', b'stbl')
            if not (hd and md and st): continue
            tipo = le(hd[0] + 8, 4)
            if tipo == b'soun' and not r['canais']:
                sd = acha(*st, b'stsd'); r['canais'] = max(1, min(2, struct.unpack('>H', le(sd[0] + 32, 2))[0])) if sd else 2
            tt = acha(*st, b'stts')
            if tipo == b'vide' and 'fps' not in r and tt:
                esc = struct.unpack('>I', le(md[0] + (20 if le(md[0], 1) == b'\x01' else 12), 4))[0]
                n = struct.unpack('>I', le(tt[0] + 4, 4))[0]; d = le(tt[0] + 8, min(n, 2000000) * 8); q = s = 0
                for c, v in struct.iter_unpack('>II', d[:len(d) // 8 * 8]): q += c; s += c * v
                if q and s:
                    v = q * esc / s; perto = min((24000/1001, 24, 25, 30000/1001, 30, 50, 60000/1001, 60, 120), key=lambda z: abs(z - v))
                    r['fps'] = round(perto if abs(perto - v) / v < .01 else v, 4)
    return r

def adobe():
    """programas da Adobe instalados neste computador, o mais novo de cada"""
    r = {}
    for k, m in (('premiere', 'Adobe Premiere*'), ('after', 'Adobe After Effects*')):
        a = [x for x in glob.glob(f'/Applications/{m}/{m}.app') + glob.glob(f'/Applications/{m}.app') if 'Render' not in x]
        if a: r[k] = sorted(a)[-1]
    return r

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
            return self.js({'midias': ls('midias'), 'exportados': ls('exportados'), 'projetos': pj, 'adobe': {k: os.path.basename(v)[:-4] for k, v in adobe().items()}})
        if p == '/api/ficha':
            f = local(parse_qs(urlsplit(self.path).query).get('src', [''])[0])
            if not f: return self.js({'erro': 'nada aqui'}, 404)
            try: return self.js(ficha(f))
            except Exception: return self.js({})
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
        if p.startswith('/api/adobe/'):
            partes = [limpo(x) for x in p[11:].split('/')]; raiz = os.path.join(BASE, 'exportados')
            if len(partes) == 1:  # pasta nova, com as mídias dentro
                lista = [(local(m['src']), limpo(m['nome'])) for m in json.loads(self.rfile.read(n))['midias']]
                if any(not a for a, _ in lista): return self.js({'erro': 'Não achei um dos arquivos do projeto.'}, 404)
                nome = livre(raiz, partes[0]); pasta = os.path.join(raiz, nome); os.makedirs(os.path.join(pasta, 'midias'))
                for a, b in lista:
                    alvo = os.path.join(pasta, 'midias', b)
                    # clone do Mac: instantâneo e sem ocupar espaço novo; se não der, copia de verdade
                    if subprocess.run(['/bin/cp', '-c', a, alvo], capture_output=True).returncode:
                        if shutil.disk_usage(raiz).free < os.path.getsize(a) + 2e9: return self.js({'erro': 'pouco espaço no Mac'}, 507)
                        shutil.copyfile(a, alvo)
                return self.js({'pasta': nome, 'caminho': pasta})
            pasta = os.path.join(raiz, partes[0]); e = partes[1].lower().rsplit('.', 1)[-1]
            if len(partes) != 2 or n > 3e8 or e not in ('xml', 'jsx', 'srt', 'txt', 'png') or not os.path.isdir(os.path.join(pasta, 'midias')):
                self.close_connection = True; return self.js({'erro': 'nada aqui'}, 404)
            with open(os.path.join(pasta, 'midias' if e == 'png' else '', partes[1]), 'wb') as h: h.write(self.rfile.read(n))
            return self.js({'ok': True})
        if p.startswith('/api/abrir/'):
            quem, nome = (p[11:].split('/') + [''])[:2]; pasta = os.path.join(BASE, 'exportados', limpo(nome)); apps = adobe()
            if not os.path.isdir(os.path.join(pasta, 'midias')): return self.js({'erro': 'Não achei a pasta.'}, 404)
            arq = glob.glob(os.path.join(glob.escape(pasta), {'premiere': '*.xml', 'after': '*.jsx'}.get(quem, '-')))
            if quem == 'pasta': cmd = ['open', pasta]
            elif quem == 'premiere' and quem in apps and arq: cmd = ['open', '-a', apps[quem], arq[0]]
            elif quem == 'after' and quem in apps and arq:
                prog = os.path.basename(apps[quem])[:-4]
                cmd = ['osascript', '-e', f'tell application "{prog}"', '-e', 'activate', '-e', 'DoScriptFile ' + json.dumps(arq[0], ensure_ascii=False), '-e', 'end tell']
            else: return self.js({'erro': 'O programa não está instalado neste computador.'}, 404)
            subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); return self.js({'ok': True})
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
