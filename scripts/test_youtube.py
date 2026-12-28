"""Prueba youtube.py y facebook.py contra un servidor simulado: subir, no repetir, parar y error."""
import http.server, json, os, subprocess, sys, tempfile, threading

visto, canal, proceso = [], ["@HistoriasConCafeYT"], []


class S(http.server.BaseHTTPRequestHandler):
    def do_POST(self):
        cuerpo = self.rfile.read(int(self.headers["Content-Length"]))
        visto.append((self.command, self.path.split("?")[0], cuerpo))
        self.send_response(200)
        if self.path.startswith("/upload/youtube/v3/videos"):
            self.send_header("Location", f"http://127.0.0.1:{self.server.server_port}/sesion")
        self.end_headers()
        self.wfile.write(json.dumps({"access_token": "t", "id": "ID1", "video_id": "V1", "upload_url": f"http://127.0.0.1:{self.server.server_port}/sube", "success": True}).encode())
    do_PUT = do_POST

    def do_DELETE(self):
        visto.append(("DELETE", self.path, b""))
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b'{"success": true}')

    def do_GET(self):
        if "processingDetails" in self.path:
            visto.append(("GET", self.path, b""))
            self.send_response(200); self.end_headers()
            self.wfile.write(json.dumps({"items": [{"processingDetails": {"processingStatus": proceso.pop(0) if proceso else "succeeded"}}]}).encode())
            return
        self.send_response(200)
        self.end_headers()
        self.wfile.write(json.dumps({"items": [{"snippet": {"customUrl": canal[0]}}], "id": "P1", "name": "Pagina", "category": "x"}).encode())

    def log_message(self, *a):
        pass


s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), S)
threading.Thread(target=s.serve_forever, daemon=True).start()
u = f"http://127.0.0.1:{s.server_port}"
env = {**os.environ, "YT_API": u, "YT_AUTH": u + "/token", "YT_CLIENT_ID": "a", "YT_CLIENT_SECRET": "b", "YT_REFRESH_TOKEN": "c", "no_proxy": "127.0.0.1", "YT_ESPERA": "0"}
guion = os.path.abspath("scripts/youtube.py")
with tempfile.TemporaryDirectory() as t:
    os.mkdir(t + "/cola")
    open(t + "/v.mp4", "wb").write(b"video"); open(t + "/m.jpg", "wb").write(b"foto")
    q = {"video": "v.mp4", "miniatura": "m.jpg", "fecha": "2099-01-01T16:00:00+01:00", "titulo": "Ñ 🐻", "texto": "x"}
    f = t + "/cola/1.json"
    pon = lambda x: json.dump(x, open(f, "w"))
    lee = lambda: json.load(open(f))
    corre = lambda **e: subprocess.run([sys.executable, guion], cwd=t, env={**env, **e}, capture_output=True, text=True)
    proceso[:] = ["processing"] * 2; pon(q); r = corre(); assert r.returncode == 0, r
    meta = json.loads(visto[1][2])
    assert meta["status"]["publishAt"] == "2099-01-01T15:00:00Z" and meta["status"]["privacyStatus"] == "private"
    assert meta["snippet"]["title"] == "Ñ 🐻" and visto[2][2] == b"video" and [x[0] for x in visto[3:6]] == ["GET"] * 3 and visto[6][2] == b"foto" and lee()["id"] == "ID1" and lee()["miniatura_puesta"]
    n = len(visto); assert corre().returncode == 0 and len(visto) == n, "no debe subirlo dos veces"
    proceso[:] = ["processing"] * 60; pon({k: v for k, v in lee().items() if k != "miniatura_puesta"}); assert corre().returncode == 1 and lee()["id"] == "ID1" and "procesando" in lee()["error"]
    n = len(visto); assert corre().returncode == 0 and len(visto) == n + 3 and visto[-1][2] == b"foto" and "error" not in lee(), "reintenta solo la miniatura"
    n = len(visto); pon({**lee(), "titulo": "Nuevo", "cambiar": True}); assert corre().returncode == 0 and len(visto) == n + 2 and visto[-1][0] == "PUT"
    assert json.loads(visto[-1][2])["id"] == "ID1" and json.loads(visto[-1][2])["snippet"]["title"] == "Nuevo" and lee()["cambiado"] == "Nuevo" and "cambiar" not in lee()
    pon({**lee(), "publicar": True}); assert corre().returncode == 0 and lee()["publicado"] and "publicar" not in lee()
    assert json.loads(visto[-1][2])["status"]["privacyStatus"] == "public" and "publishAt" not in json.loads(visto[-1][2])["status"]
    pon({**lee(), "parar": True}); assert corre().returncode == 0
    assert "publishAt" not in json.loads(visto[-1][2])["status"] and lee()["parado"]
    pon({**q, "fecha": "2020-01-01T00:00:00+01:00"}); r = corre(); assert r.returncode == 1 and "id" not in lee() and "pasado" in lee()["error"]
    pon({"comprobar": True}); n = len(visto); assert corre().returncode == 0 and lee()["canal"] and len(visto) == n + 1
    canal[0] = "@otro"; pon(q); n = len(visto); assert corre().returncode == 1 and "id" not in lee() and len(visto) == n + 1, "otro canal: no sube"
    os.mkdir(t + "/cola-en"); f = t + "/cola-en/1.json"; pon(q); en = dict(YT_COLA="cola-en", YT_IDIOMA="en"); n = len(visto)
    assert corre(**en).returncode == 1 and "id" not in lee() and len(visto) == n + 1, "las claves de otro canal no suben al inglés"
    assert corre(**en, YT_CANAL="@Otro").returncode == 0 and lee()["id"] == "ID1" and json.loads(visto[n + 2][2])["snippet"]["defaultLanguage"] == "en"
    f = t + "/cola/1.json"; pon(q); r = corre(YT_REFRESH_TOKEN=""); assert r.returncode == 1 and "YT_REFRESH_TOKEN" in r.stderr

    guion, f = os.path.join(os.path.dirname(guion), "facebook.py"), t + "/cola-fb/1.json"
    os.mkdir(t + "/cola-fb"); env.update(FB_API=u, FB_PAGE_TOKEN="p")
    pon({"comprobar": True}); r = corre(); assert r.returncode == 0 and lee()["canal"] == "Pagina (P1)", r
    pon(q); n = len(visto); r = corre(); assert r.returncode == 0 and lee()["id"] == "V1", r
    assert visto[n][1] == "/P1/video_reels" and visto[n + 1][2] == b"video" and b"SCHEDULED" in visto[n + 2][2] and b"4070962800" in visto[n + 2][2]
    n = len(visto); assert corre().returncode == 0 and len(visto) == n
    pon({**lee(), "parar": True}); assert corre().returncode == 0 and visto[-1][:2] == ("DELETE", "/V1") and lee()["parado"]
print("bien")
