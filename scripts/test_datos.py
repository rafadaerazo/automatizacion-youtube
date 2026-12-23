"""Prueba datos.py sin red: solo vídeos públicos, retención y aviso si falta el permiso."""
import json, os, sys, tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import datos

datos.token = lambda: ("t", "")
V = lambda i, p: {"id": i, "snippet": {"title": i, "publishedAt": "2026-10-01"}, "contentDetails": {"duration": "PT30S"}, "statistics": {"viewCount": "5"}, "status": {"privacyStatus": p}}
permiso = True


def lee(url, auth, **q):
    if "channels" in url: return {"items": [{"statistics": {"subscriberCount": "3"}, "contentDetails": {"relatedPlaylists": {"uploads": "U"}}}]}
    if "playlistItems" in url: return {"items": [{"contentDetails": {"videoId": x}} for x in "AB"]}
    if "/videos" in url: return {"items": [V("A", "public"), V("B", "private")]}
    if not permiso: raise RuntimeError("HTTP 403")
    d = [q["dimensions"]] + q["metrics"].split(",")
    return {"columnHeaders": [{"name": x} for x in d], "rows": [["A" if d[0] == "video" else 0.5] + [1.0] * (len(d) - 1)]}


datos.lee = lee
with tempfile.TemporaryDirectory() as t:
    os.chdir(t)
    datos.main(); r = json.load(open("datos/youtube.json"))
    assert list(r["videos"]) == ["A"] and r["videos"]["A"]["viewCount"] == 5 and r["videos"]["A"]["retencion"] == [[0.5, 1.0]] and r["suscriptores"] == 3 and "aviso" not in r
    permiso = False; datos.main(); r = json.load(open("datos/youtube.json"))
    assert "403" in r["aviso"] and r["videos"]["A"]["viewCount"] == 5
    h = open("datos/historial.csv").read().splitlines()
    assert len(h) == 2 and h[1].endswith(",A,5,0,0,3"), "una línea por vídeo y día"
print("bien")
