# Historias con Café: cómo crear un short

Canal de historia y datos curiosos, en español. Vídeos animados, sin cara, con voz generada.
El repositorio es PÚBLICO: nunca guardes claves, correos ni datos personales.

## Pasos
1. Lee `ESTADO.md` y no repitas tema. Lee también `MEJORAS.md` y aplica lo aprendido.
2. Usa el siguiente tema de `referencias/PROXIMOS.md`; si no hay, elige un hecho real, sorprendente y dibujable con siluetas, mapas, objetos o animales. Varía época y país. Evita tragedias recientes, política actual y caras de personas reales. Si Metricool tiene estadísticas, prioriza lo que mejor funciona.
3. Contrasta cada dato con búsqueda web en al menos dos fuentes fiables. Lo que no se confirme, fuera. Si es una versión popular exagerada, dilo.
4. `scripts/preparar.sh`.
5. Copia la carpeta del último short a `shorts/NNN-nombre` y borra su MP4 y `PROMPTS_FLOW.md`. Escribe `guion.json`: 8-10 frases, 30-40 segundos, gancho en la primera, una sola idea, cierre con gracia. En `voz`, los números en letras.
6. `.cache/venv/bin/python scripts/voz.py shorts/NNN-nombre`
7. Reescribe las escenas de `src/index.tsx` (una por frase). Reutiliza Desk, Card, Stamp, Big, Hazard, Count y Subs, pero dibuja figuras nuevas y cambia colores y composición: dos shorts seguidos no deben parecer el mismo. En `Subs`, `hab` calcula cuánto dura cada número hablado: adáptalo a los números del guion.
8. Revisa fotogramas de todas las escenas con `scripts/render.sh CARPETA FOTOGRAMA foto.png` y mira las imágenes. Corrige textos cortados o tapados y dibujos irreconocibles. Nada importante por debajo de y=1620.
9. `scripts/render.sh shorts/NNN-nombre`
10. Miniatura OBLIGATORIA: si existe `referencias/miniaturas/FECHA.jpg` para hoy, revísala y úsala (cópiala como `NNN-nombre.jpg`, menos de 2 MB). Si no, rediseña `Portada` en `src/index.tsx` y genera `scripts/render.sh shorts/NNN-nombre portada`. Mírala también reducida a 150 px de ancho.
    - Estilo que quiere el usuario: `referencias/ESTILO_MINIATURA.md`. Acércate todo lo posible con los medios que haya y no repitas el fondo amarillo de rayos del 001. Envíale también el prompt ya relleno, por si quiere hacerla él en Flow.
    - Una figura enorme, un contraste absurdo o una incógnita, y 2-4 palabras gigantes. Colores fuertes y distintos a la anterior.
    - Que dé curiosidad sin destripar el final ni mentir: lo que promete tiene que salir en el vídeo.
    - Texto y figura principal entre y=240 y y=1680, porque las cuadrículas recortan los bordes.
11. Añade la fila en `ESTADO.md`, haz commit y push a `main`.
12. Prográmalo (ver Publicar) y envía el MP4 y la miniatura al usuario con título, texto de TikTok, fuentes, dudas sobre los datos y la hora a la que saldrá.

## Publicar
- El usuario autorizó el 22-12-2026 publicar los shorts nuevos de este canal sin aprobar cada uno. Vale solo para estos shorts, en el YouTube y el TikTok de Historias con Café.
- Deja al menos 4 horas entre enviarle el vídeo y la publicación, para que pueda pararlo. Si dice que no, pásalo a borrador (`draft: true`) enseguida.
- Si queda una duda seria (dato sin confirmar, voz mal transcrita, dibujo confuso, tema delicado), NO lo programes: pregunta.
- Hora: consulta en Metricool la mejor hora de ese día para cada red, por separado, y elige la más alta que respete las 4 horas. Cuando haya estadísticas propias suficientes, mandan ellas.
- Se programa con Metricool (conector), marca con YouTube y TikTok de Historias con Café, hora de Madrid.
- El vídeo se pasa con `https://raw.githubusercontent.com/rafadaerazo/automatizacion-youtube/main/shorts/NNN-nombre/NNN-nombre.mp4`.
- YouTube: `type: short`, `privacy: public`, `madeForKids: false`, categoría `EDUCATION`. TikTok: `isAigc: true`.
- Textos (petición del usuario, 22-12-2026: descripciones trabajadas y con hashtags). Escríbelos para cada vídeo, nunca copiados del anterior:
  - Título de YouTube: menos de 60 caracteres, gancho y palabra clave al principio, sin destripar el final. Sin hashtags.
  - Descripción de YouTube: primera frase con gancho y las palabras que la gente buscaría (nombre, lugar, año); 2-3 frases con un dato que no salga en el vídeo, también contrastado; una pregunta fácil de contestar; "Fuentes:" con 2 enlaces; al final 3-5 hashtags.
  - TikTok: texto distinto al de YouTube, 1-3 frases con gancho, palabras clave y pregunta; máximo 5 hashtags (límite de TikTok).
  - Hashtags: 2 del tema concreto (#Wojtek, #SegundaGuerraMundial), 1-2 del nicho (#Historia, #Curiosidades) y #HistoriasConCafé. Nada de #fyp, #viral ni etiquetas que no tengan que ver.
  - Tono animado y cercano, como quien cuenta un cotilleo: frases cortas, humor y líneas separadas, nada de estilo enciclopedia. Emojis si aportan: 2-4 por texto, relacionados con el tema, nunca en fila. En temas con muertes, humor con cuidado y menos emojis.
  - Apunta en `ESTADO.md` los hashtags usados para comparar resultados en el resumen semanal.
- Miniatura: `videoThumbnailUrl` con el JPG del repo (misma ruta, `.jpg`) en YouTube y TikTok. Si Metricool lo rechaza, programa sin ella y avisa. En TikTok personal se ignora sin avisar: por eso el primer segundo del vídeo debe funcionar también como portada.
- Nada de Buffer ni otros gestores (decisión del usuario): Metricool hasta agotar su límite mensual.
- Después, actualiza `ESTADO.md`.

No puedes oír el audio: dilo siempre. Comprueba la voz con un transcriptor (p. ej. sherpa-onnx con Whisper small, en GitHub) y corrige lo que salga mal.
