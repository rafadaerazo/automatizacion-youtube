"""Programa reels en la Página de Facebook desde cola-fb/*.json. Mismo formato que youtube.py, sin título ni miniatura.
Con "parar": true, borra el reel programado (el vídeo sigue en el repo)."""
import json, os, sys, urllib.parse

from youtube import cuando, pide, recorre

API = os.environ.get("FB_API", "https://graph.facebook.com")
pagina = {}


def entrar():
    if not os.environ.get("FB_PAGE_TOKEN"):
        sys.exit("Falta el secreto FB_PAGE_TOKEN en GitHub")
    auth = "Bearer " + os.environ["FB_PAGE_TOKEN"]
    # "category" solo existe en Páginas: con una clave de usuario, Facebook devuelve error.
    pagina.update(pide(f"{API}/me?fields=id,name,category", metodo="GET", Authorization=auth)[1])
    return auth, f"{pagina['name']} ({pagina['id']})"


def fase(auth, **datos):
    x = pide(f"{API}/{pagina['id']}/video_reels", urllib.parse.urlencode(datos).encode(), Authorization=auth)[1]
    if x.get("success") is False:
        raise RuntimeError(json.dumps(x)[:500])
    return x


def subir(q, auth):
    hora = int(cuando(q).timestamp())
    video = open(q["video"], "rb").read()
    x = fase(auth, upload_phase="start")
    pide(x["upload_url"], video, Authorization=auth.replace("Bearer", "OAuth"),
         literales={"offset": "0", "file_size": str(len(video))}, Content_Type="application/octet-stream")
    fase(auth, upload_phase="finish", video_id=x["video_id"], video_state="SCHEDULED", scheduled_publish_time=hora, description=q["texto"])
    return x["video_id"]


def parar(q, auth):
    pide(f"{API}/{q['id']}", metodo="DELETE", Authorization=auth)


if __name__ == "__main__":
    recorre("cola-fb", entrar, subir, parar)
