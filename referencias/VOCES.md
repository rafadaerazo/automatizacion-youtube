# Encargo para una sesión LOCAL en el PC del usuario: sacar las voces de Google

Hace falta Claude in Chrome. Si esta sesión no tiene esas herramientas o corre en la nube, para y dilo en la primera línea, con lo que falta activar. Sin claves de API ni conectores.

## Qué hacer
1. Pendientes: las carpetas de `largos/`, `shorts/` y `pilotos/` de este repositorio (https://github.com/rafadaerazo/automatizacion-youtube) que tienen `guion-voces.txt` y no tienen carpeta `voces/`. Haz primero `git pull` y empieza por el número más bajo.
2. Abre una pestaña nueva en https://aistudio.google.com/generate-speech. Para las voces, usa solo esa página y GitHub. Si pide iniciar sesión, aceptar condiciones o activar la facturación, para y avisa al usuario: lo hace él.
3. Modo de dos voces: Narrador = Elio, Personaje = Finn (si no está, Enzo). El usuario ya ha elegido Elio: no hace falta muestra ni esperar su sí.
4. Pega el ESTILO del archivo en las instrucciones y cada bloque como texto, tal cual, sin cambiar ni una palabra. No debe leer en voz alta "Narrador" ni "Personaje".
5. Genera y descarga un audio por bloque: `1`, `2`, `3`... (en un short, `1`). Comprueba que cada archivo existe y que dura más o menos lo que toca: unas 15 letras por segundo. Si sale cortado, repítelo.
6. Si llegas al límite gratuito de Google, para, entrega lo que haya y di cuándo se puede seguir.

## Cómo entregarlos
Guárdalos en la carpeta `voces/` del vídeo (por ejemplo, `shorts/006-caballo-hans/voces/1.wav`), en la rama `main`:
- con git, si este PC puede subir a ese repositorio (el 28-12-2026 `git push` se quedaba colgado: no esperes más de un minuto y usa la web);
- si no, con Chrome: `https://github.com/rafadaerazo/automatizacion-youtube/upload/main/CARPETA/voces`, con la sesión de GitHub del usuario ya abierta;
- si tampoco, déjalos en Descargas y pide al usuario que los arrastre al chat "Automatización YouTube".

El repositorio es público: sube solo los audios. No toques `cola/`, los guiones ni nada más (salvo el estado en `referencias/ENLACES.md`), y no publiques vídeos: del montaje y la publicación se encarga el chat "Automatización YouTube".

Al acabar, di qué audios has subido y cuánto dura cada uno.

## Enlazar los shorts con el vídeo largo (el usuario lo pidió el 28-12-2026)
Hazlo antes que las voces, aunque no haya voces pendientes. Son las filas `pendiente` de `referencias/ENLACES.md`:
1. Abre la dirección de la fila en su Chrome, en el canal Historias con Café (son dos cuentas de Google distintas: si Chrome está en One Text Lies, cambia desde el menú de cuenta de Studio; el de youtube.com no sirve). Comprueba que el título es el del short.
2. «Vídeo relacionado» (puede estar en «Mostrar más») → elige el de la fila → Guardar. No cambies nada más: ni título, ni visibilidad, ni fecha.
3. Recarga, comprueba que se ha guardado y cambia `pendiente` por `hecho` en `main` (con git o con el editor de GitHub).
- Si el short aún no es público y Studio no deja elegirlo, déjalo `pendiente` para otro día.
- Si Studio pide iniciar sesión, verificar la cuenta o aceptar condiciones, para y avisa al usuario.

## Canal en inglés
Si `referencias/CANAL_EN.md` sigue `pendiente`, haz también ese encargo, una sola vez.

## Tarea diaria en el PC (27-12-2026: el usuario no quiere copiar mensajes en cada vídeo)
- Una tarea programada local lee este archivo cada día, pone los enlaces pendientes y saca todas las voces pendientes. Si no hay nada pendiente, termina sin abrir Chrome y sin avisar.
- Lo que cambie (carpetas, canales nuevos, voces) se escribe AQUÍ: la tarea no hay que tocarla.
- El chat "Automatización YouTube" deja los guiones con dos días de adelanto, así que un día con el PC apagado no para el canal.
