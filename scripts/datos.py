"""Guarda en datos/youtube.json las cifras de los vídeos públicos del canal.
La retención necesita el permiso yt-analytics.readonly; sin él, lo apunta en "aviso" y guarda el resto."""
import datetime as d, json, os, urllib.parse

from youtube import API, pide, token

ANA = os.environ.get("YT_ANA", "https://youtubeanalytics.googleapis.com")

DESDE = "2026-09-01"  # antes de esa fecha, los vídeos no son de este proyecto


def lee(url, auth, **q):
    return pide(f"{url}?{urllib.parse.urlencode(q)}", metodo="GET", Authorization=auth)[1]


def informe(auth, metricas, dimension, videos):
    r = lee(ANA + "/v2/reports", auth, ids="channel==MINE", startDate=DESDE, endDate=d.date.today().isoformat(),
            metrics=metricas, dimensions=dimension, filters="video==" + ",".join(videos))
    nombres = [c["name"] for c in r["columnHeaders"]]
    return [dict(zip(nombres, f)) for f in r.get("rows") or []]


def main():
    auth, _ = token()
    canal = lee(API + "/youtube/v3/channels", auth, part="statistics,contentDetails", mine="true")["items"][0]
    lista = lee(API + "/youtube/v3/playlistItems", auth, part="contentDetails", maxResults=50,
                playlistId=canal["contentDetails"]["relatedPlaylists"]["uploads"]).get("items", [])
    ids = ",".join(x["contentDetails"]["videoId"] for x in lista)
    items = lee(API + "/youtube/v3/videos", auth, part="snippet,statistics,status,contentDetails", id=ids)["items"] if ids else []
    videos = {v["id"]: {"titulo": v["snippet"]["title"], "publicado": v["snippet"]["publishedAt"], "duracion": v["contentDetails"]["duration"],
                        **{k: int(v["statistics"].get(k, 0)) for k in ("viewCount", "likeCount", "commentCount")}}
              for v in items if v["status"]["privacyStatus"] == "public" and v["snippet"]["publishedAt"] >= DESDE}
    sal = {"leido": d.datetime.now(d.timezone.utc).isoformat(timespec="minutes"),
           "suscriptores": int(canal["statistics"].get("subscriberCount", 0)), "videos": videos}
    try:
        if videos:
            for f in informe(auth, "engagedViews,averageViewDuration,averageViewPercentage,subscribersGained,shares", "video", videos):
                videos[f.pop("video")].update(f)
            for v in videos:
                videos[v]["retencion"] = [[f["elapsedVideoTimeRatio"], round(f["audienceWatchRatio"], 3)]
                                          for f in informe(auth, "audienceWatchRatio", "elapsedVideoTimeRatio", [v])]
    except RuntimeError as e:
        sal["aviso"] = "Sin estadísticas avanzadas: " + str(e)[:300]
    os.makedirs("datos", exist_ok=True)
    json.dump(sal, open("datos/youtube.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
