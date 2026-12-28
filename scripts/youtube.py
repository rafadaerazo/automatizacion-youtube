"""Sube a YouTube los vídeos de cola/*.json y guarda su id en el mismo archivo.

{"video": "shorts/.../x.mp4", "miniatura": "shorts/.../x.jpg", "fecha": "2026-12-24T16:00:00+01:00",
 "titulo": "...", "texto": "...", "etiquetas": ["..."]}
Guarda "miniatura_puesta" al ponerla; si falla, lo reintenta en la siguiente ejecución sin volver a subir el vídeo.
Con "cambiar": true, un vídeo ya subido recibe el título, el texto y las etiquetas del archivo.
Con "publicar": true, un vídeo ya subido se hace público al momento.
Con "parar": true, un vídeo ya subido pasa a privado y no se publica.
{"comprobar": true} solo prueba las claves y el canal.
Canal en inglés: misma forma en cola-en/, con YT_CANAL, YT_COLA e YT_IDIOMA (ver .github/workflows/youtube.yml).
"""
import datetime as d, glob, json, os, sys, time, urllib.error, urllib.parse, urllib.request

API = os.environ.get("YT_API", "https://www.googleapis.com")
CANAL = os.environ.get("YT_CANAL", "@historiasconcafeyt").lower()
IDIOMA = os.environ.get("YT_IDIOMA", "es")
AUTH = os.environ.get("YT_AUTH", "https://oauth2.googleapis.com/token")


def pide(url, datos=None, metodo="POST", literales={}, **cab):
    r = urllib.request.Request(url, datos, {**{k.replace("_", "-"): v for k, v in cab.items()}, **literales}, method=metodo)
    try:
        with urllib.request.urlopen(r, timeout=600) as x:
            return x.headers, json.loads(x.read() or b"{}")
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"HTTP {e.code}: {e.read().decode(errors='replace')[:500]}") from None


def token():
    faltan = [k for k in ("YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN") if not os.environ.get(k)]
    if faltan:
        sys.exit("Faltan secretos en GitHub: " + ", ".join(faltan))
    c = {"client_id": os.environ["YT_CLIENT_ID"], "client_secret": os.environ["YT_CLIENT_SECRET"],
         "refresh_token": os.environ["YT_REFRESH_TOKEN"], "grant_type": "refresh_token"}
    auth = "Bearer " + pide(AUTH, urllib.parse.urlencode(c).encode())[1]["access_token"]
    canales = pide(f"{API}/youtube/v3/channels?part=snippet&mine=true", metodo="GET", Authorization=auth)[1].get("items", [])
    # La cuenta puede tener varios canales: nunca publicar en otro.
    if [x["snippet"].get("customUrl", "").lower() for x in canales] != [CANAL]:
        raise RuntimeError(f"las claves no son del canal {CANAL}")
    return auth, CANAL


def estado(**mas):
    return {"privacyStatus": "private", "selfDeclaredMadeForKids": False, "embeddable": True, **mas}


def cuando(q):
    fecha = d.datetime.fromisoformat(q["fecha"])
    if fecha <= d.datetime.now(d.timezone.utc):
        raise RuntimeError("la fecha ya ha pasado")
    return fecha


def ficha(q):
    return {"title": q["titulo"], "description": q["texto"], "tags": q.get("etiquetas", []),
            "categoryId": "27", "defaultLanguage": IDIOMA, "defaultAudioLanguage": IDIOMA}


def cambiar(q, auth):
    pide(f"{API}/youtube/v3/videos?part=snippet", json.dumps({"id": q["id"], "snippet": ficha(q)}).encode(),
         "PUT", Authorization=auth, Content_Type="application/json")


def subir(q, auth):
    fecha = cuando(q)
    meta = {"snippet": ficha(q),
            "status": estado(publishAt=fecha.astimezone(d.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"))}
    video = open(q["video"], "rb").read()
    cab, _ = pide(f"{API}/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", json.dumps(meta).encode(),
                  Authorization=auth, Content_Type="application/json; charset=UTF-8",
                  X_Upload_Content_Type="video/mp4", X_Upload_Content_Length=str(len(video)))
    return pide(cab["Location"], video, "PUT", Authorization=auth, Content_Type="video/mp4")[1]["id"]


def parar(q, auth):
    pide(f"{API}/youtube/v3/videos?part=status", json.dumps({"id": q["id"], "status": estado()}).encode(),
         "PUT", Authorization=auth, Content_Type="application/json")


def publicar(q, auth):
    pide(f"{API}/youtube/v3/videos?part=status", json.dumps({"id": q["id"], "status": estado(privacyStatus="public")}).encode(),
         "PUT", Authorization=auth, Content_Type="application/json")


def miniatura(q, auth):
    """YouTube no aplica la miniatura vertical de un Short si llega antes de terminar de procesar el vídeo."""
    for _ in range(60):
        v = pide(f"{API}/youtube/v3/videos?part=processingDetails&id={q['id']}", metodo="GET", Authorization=auth)[1]["items"][0]
        if v["processingDetails"]["processingStatus"] != "processing":
            break
        time.sleep(float(os.environ.get("YT_ESPERA", 10)))
    else:
        raise RuntimeError("miniatura sin poner: YouTube sigue procesando el vídeo")
    r = pide(f"{API}/upload/youtube/v3/thumbnails/set?videoId={q['id']}", open(q["miniatura"], "rb").read(),
             Authorization=auth, Content_Type="image/jpeg")[1]
    return sorted((r.get("items") or [{}])[0]) or True


def recorre(carpeta, entrar, subir, parar, miniatura=None, cambiar=None, publicar=None):
    """Procesa los pendientes de la carpeta. Guarda el id nada más subir, para no repetir la subida."""
    auth, fallos = None, 0
    for ruta in sorted(glob.glob(carpeta + "/*.json")):
        q = json.load(open(ruta, encoding="utf-8"))

        def guarda(**mas):
            q.pop("error", None)
            q.update(mas)
            json.dump(q, open(ruta, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        try:
            if q.get("comprobar"):
                if not q.get("canal"):
                    auth = auth or entrar()
                    guarda(canal=auth[1])
            elif q.get("parar"):
                if q.get("id") and not q.get("parado"):
                    auth = auth or entrar()
                    parar(q, auth[0])
                    guarda(parado=True)
            else:
                if not q.get("id"):
                    auth = auth or entrar()
                    guarda(id=subir(q, auth[0]))
                    q.pop("cambiar", None)
                if cambiar and q.get("cambiar"):
                    auth = auth or entrar()
                    cambiar(q, auth[0])
                    del q["cambiar"]
                    guarda(cambiado=q["titulo"])
                if publicar and q.get("publicar"):
                    auth = auth or entrar()
                    publicar(q, auth[0])
                    del q["publicar"]
                    guarda(publicado=True)
                if miniatura and q.get("miniatura") and not q.get("miniatura_puesta"):
                    auth = auth or entrar()
                    guarda(miniatura_puesta=miniatura(q, auth[0]))
            print(ruta, "bien")
        except (RuntimeError, OSError, KeyError, ValueError) as e:
            fallos += 1
            guarda(error=str(e))
            print(ruta, "ERROR", e)
    sys.exit(bool(fallos))


if __name__ == "__main__":
    recorre(os.environ.get("YT_COLA", "cola"), token, subir, parar, miniatura, cambiar, publicar)
