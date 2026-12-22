# Historias con Café: cómo crear un short

Canal de historia y datos curiosos, en español. Vídeos animados, sin cara, con voz generada.
El repositorio es PÚBLICO: nunca guardes claves, correos ni datos personales.

## Pasos
1. Lee `ESTADO.md` y no repitas tema. Si hay 3 o más shorts pendientes de aprobar, no crees otro: avisa y para.
2. Elige un hecho real, sorprendente y dibujable con siluetas, mapas, objetos o animales. Varía época y país. Evita tragedias recientes, política actual y caras de personas reales. Si Metricool tiene estadísticas, prioriza lo que mejor funciona.
3. Contrasta cada dato con búsqueda web en al menos dos fuentes fiables. Lo que no se confirme, fuera. Si es una versión popular exagerada, dilo.
4. `scripts/preparar.sh`.
5. Copia la carpeta del último short a `shorts/NNN-nombre` y borra su MP4 y `PROMPTS_FLOW.md`. Escribe `guion.json`: 8-10 frases, 30-40 segundos, gancho en la primera, una sola idea, cierre con gracia. En `voz`, los números en letras.
6. `.cache/venv/bin/python scripts/voz.py shorts/NNN-nombre`
7. Reescribe las escenas de `src/index.tsx` (una por frase). Reutiliza Desk, Card, Stamp, Big, Hazard, Count y Subs, pero dibuja figuras nuevas y cambia colores y composición: dos shorts seguidos no deben parecer el mismo. En `Subs`, `hab` calcula cuánto dura cada número hablado: adáptalo a los números del guion.
8. Revisa fotogramas de todas las escenas con `scripts/render.sh CARPETA FOTOGRAMA foto.png` y mira las imágenes. Corrige textos cortados o tapados y dibujos irreconocibles. Nada importante por debajo de y=1620.
9. `scripts/render.sh shorts/NNN-nombre`
10. Añade la fila en `ESTADO.md` como `pendiente de aprobar`, haz commit y push a `main`.
11. Envía el MP4 al usuario con título, texto de TikTok, fuentes, dudas sobre los datos y la hora propuesta.

## Publicar
- **Nunca publiques ni programes sin el sí explícito del usuario a ese vídeo concreto.** Una tarea programada no es un sí.
- Se programa con Metricool (conector), marca con YouTube y TikTok de Historias con Café, hora de Madrid.
- El vídeo se pasa con `https://raw.githubusercontent.com/rafadaerazo/automatizacion-youtube/main/shorts/NNN-nombre/NNN-nombre.mp4`.
- YouTube: `type: short`, `privacy: public`, `madeForKids: false`, categoría `EDUCATION`. TikTok: `isAigc: true`.
- Después, actualiza `ESTADO.md`.

No puedes oír el audio: dilo siempre y pide que lo escuche.
