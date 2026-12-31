# Historias con Café: cómo crear un short

Canal de historia y datos curiosos, en español. Vídeos animados, sin cara, con voz generada.
El repositorio es PÚBLICO: nunca guardes claves, correos ni datos personales.

## Objetivo (usuario, 23-12-2026)
Primero cumplir los requisitos de monetización; después, consolidar el canal. Comprobado el 23-12-2026, revisar si cambia:
- YouTube, primer nivel (sin anuncios): 500 suscriptores, 3 vídeos en 90 días y 3 M de visitas de Shorts en 90 días o 3.000 horas en 365 días.
- YouTube, anuncios, solicitudes desde el 1-2-2027: 1.000 suscriptores y 20 M de visitas de Shorts en 90 días u 8.000 horas en 365 días (hasta entonces, 10 M o 4.000 horas). Las visitas de Shorts en su feed no suman horas.
- YouTube rechaza contenido en serie o de plantilla: cada vídeo necesita guion, enfoque y escenas propios.
- TikTok Creator Rewards: 10.000 seguidores, 100.000 visitas en 30 días, vídeos de 1 minuto o más. Según varios blogs, España no está incluida; sin confirmar en la web oficial. No alargar vídeos solo por esto.

## Autonomía total (usuario, 28-12-2026)
«De ahora en adelante no me pidas permiso para nada y que sea autónomo total.» Manda sobre lo que digan más abajo este archivo y los textos de las tareas programadas:
- No preguntes: decide, hazlo y cuéntalo en una línea. Sigue enviándole cada vídeo 4 horas antes, por si dice «páralo».
- Duda seria con un dato, la voz o el tema: no preguntes ni lo publiques así. Quita el dato, repite la voz o cambia de tema.
- Sin audios de Elio a tiempo: usa otro guion que ya los tenga; si no hay ninguno, ese día no sale short, y avísale.
- Vale también para publicar en el canal en inglés cuando esté conectado.
- Lo que sigue haciendo solo él: pagar o contratar, iniciar sesión, aceptar condiciones, poner claves y pasar captchas o verificaciones. Borrar vídeos ya publicados o cuentas, tampoco sin que lo pida.

## Pasos
1. Lee `ESTADO.md` y no repitas tema. Lee también `MEJORAS.md` y aplica lo aprendido.
2. Usa el siguiente tema de `referencias/PROXIMOS.md`; si no hay, elige un hecho real, sorprendente y dibujable con siluetas, mapas, objetos o animales. Varía época y país, pero más de la mitad de los temas, con relación con Latinoamérica (México, Perú, Argentina, Colombia, Chile...): de ahí viene la mayor parte del público (ver `MEJORAS.md`, 27-12). Evita tragedias recientes, política actual y caras de personas reales. Si Metricool tiene estadísticas, prioriza lo que mejor funciona.
3. Contrasta cada dato con búsqueda web en al menos dos fuentes fiables. Lo que no se confirme, fuera. Si es una versión popular exagerada, dilo.
4. `scripts/preparar.sh`.
5. Estilo desde el 23-12-2026: muñecos 3D de pocas caras (`lib/m3d.tsx`; ejemplo en `shorts/000-prueba`), ver "Estilo 3D". Copia la carpeta del último short 3D (o `000-prueba`) a `shorts/NNN-nombre` y borra su MP4 y `PROMPTS_FLOW.md`. Escribe `guion.json`: 7-8 frases, 25-32 segundos como máximo (el 002, de 45 s, se vio de media solo 20 s), gancho en la primera, una sola idea, un giro o sorpresa antes del segundo 10, y un final que enlace con el principio para que se vuelva a ver. En `voz`, los números en letras. Melodía de campanillas opcional por frase con `melodia` (ver `scripts/voz.py`; solo música de dominio público).
6. `.cache/venv/bin/python scripts/voz.py shorts/NNN-nombre`
7. Reescribe las escenas de `src/index.tsx` (una por frase). Reutiliza las piezas de `lib/m3d.tsx`, Subs y Rotulo, pero dibuja figuras nuevas y cambia colores y composición: dos shorts seguidos no deben parecer el mismo. En `Subs`, `hab` calcula cuánto dura cada número hablado: adáptalo a los números del guion.
8. Revisa fotogramas de todas las escenas con `scripts/render.sh CARPETA FOTOGRAMA foto.png` y mira las imágenes. Corrige textos cortados o tapados y dibujos irreconocibles. Nada importante por debajo de y=1620.
9. `scripts/render.sh shorts/NNN-nombre`
10. Miniatura OBLIGATORIA: si existe `referencias/miniaturas/FECHA.jpg` para hoy, revísala y úsala (cópiala como `NNN-nombre.jpg`, menos de 2 MB). Si no, rediseña `Portada` en `src/index.tsx` y genera `scripts/render.sh shorts/NNN-nombre portada`. Mírala también reducida a 150 px de ancho.
    - Estilo que quiere el usuario: `referencias/ESTILO_MINIATURA.md`. Acércate todo lo posible con los medios que haya y no repitas el fondo amarillo de rayos del 001. Envíale también el prompt ya relleno, por si quiere hacerla él en Flow.
    - Una figura enorme, un contraste absurdo o una incógnita, y 2-4 palabras gigantes. Colores fuertes y distintos a la anterior.
    - Que dé curiosidad sin destripar el final ni mentir: lo que promete tiene que salir en el vídeo.
    - Texto y figura principal entre y=240 y y=1680, porque las cuadrículas recortan los bordes.
11. Añade la fila en `ESTADO.md`, haz commit y push a `main`.
12. Prográmalo (ver Publicar) y envía el MP4 y la miniatura al usuario con título, texto de TikTok, fuentes, dudas sobre los datos y la hora a la que saldrá.

## Ganchos (consejos que pasó el usuario, 23-12-2026)
Escribe 3 comienzos de tipos distintos y quédate con el más fuerte. Tipos:
1. Final primero: el resultado más impactante, y luego cómo se llegó ahí.
2. Pregunta que pica: "¿por qué...?" con un dato raro que casi nadie sepa contestar.
3. Lo que nadie cuenta: solo si de verdad es poco conocido. Es el más gastado: úsalo poco.
4. Número concreto: cifra exacta y contrastada, nunca inventada ni redondeada para impresionar.
5. Rompe lo que creen: contradice una creencia común que sea falsa de verdad.
- LA BOMBA, LA PRIMERA (usuario, 31-12-2026: «aunque la sueltes al principio, por lo menos se quedan a ver por qué esa bomba; si la cuentas después y no se quedan, de nada sirve»): lo más loco va en la primera frase. Lo que se guarda no es la bomba, sino el porqué o el cómo, que se contesta después del segundo 10. Aviso: el oso (002) lo contó todo y no dejó ningún porqué; se quedó el 51 %, pero se vio de media el 45 %.
- La segunda frase empuja la historia con una acción o contesta al gancho; nunca vuelve atrás a explicar. Fecha y lugar, en el rótulo (en el 001 y el 002 la gente se iba justo ahí, segundos 5 a 10).
- Se entiende en 2 segundos, sin saludo ni presentación, y la primera imagen muestra lo mismo que dice la voz.
- Primer segundo (norma fija del usuario, desde el 007, 28-12-2026; ejemplo en `shorts/007-luna`): el vídeo empieza con la acción ya en marcha (algo cae, se rompe, persigue o explota) y sin rótulo tapándola. Nada de muñeco de pie mirando de frente: los shorts 002 a 006 empiezan casi igual y la mitad de la gente deslizó sin quedarse. La frase empieza por lo raro, no por la fecha, el lugar ni "con seis artículos".
- GANCHO FUERTE (norma del usuario, 29-12-2026: "cualquiera que lo pase y dure un segundo viendo el video no se va a sentir atraído"). CORREGIDO el 31-12-2026 con datos de Studio: abrir con el grito de un personaje sin contexto ha dado el peor resultado (pierna, «¡Oiga, que es mía!», se quedó el 31 %). Los que más enganchan (Hans 67 %, Londres 54 %, oso 51 %) cuentan la locura entera nada más empezar. Ejemplos nuevos: `shorts/011-cacareco` y `shorts/012-diez-dias`:
  - Primera frase, del narrador: la premisa absurda completa, entendible sin saber nada («¡Una rinoceronte se presenta a las elecciones... y arrasa!»).
  - Fotograma 0: esa misma locura ya ocurriendo, plano legible (el raro en el centro y entero, un objeto o cartel que lo explique), no solo una cara pegada a la cámara.
  - El grito del personaje, con primer plano y rótulo de pregunta, va en el segundo 4, como segundo golpe.
  - Prohibido abrir presentando a alguien ("Un abogado francés...").
- SEGUNDO 4 (desde el 009, 30-12-2026): en TODOS los shorts la mayor caída está entre los segundos 4 y 5 (de 17 a 35 puntos); Hans es el que menos pierde. Entre el 3,5 y el 6 va un segundo golpe: una acción nueva o una pregunta que se pueda contestar mentalmente («¿Tres más dos?»). Prohibido ahí la fecha, el lugar o la explicación («Nochebuena de 1914...», «Porque esto es...»): van después del segundo 6 o en el rótulo. Si el guion ya tiene voces, se reordenan los trozos o se cambia de plano con algo inesperado justo ahí.
- Mientras se revisa: mira el fotograma 0 y los de los segundos 0,3 y 1. Si se parecen entre ellos o al arranque del short anterior, rehazlo. El final enlaza con el fotograma 0 sin corte.
- Lo que promete, el vídeo lo cumple. No repitas tipo dos días seguidos.
- Apunta el tipo en `ESTADO.md` ("gancho: número") para comparar cuál retiene más cuando haya al menos 3 vídeos de cada uno.

## Estilo 3D (petición del usuario)
- Referencia: un TikTok de muñecos 3D cabezones con humor. Se copia el tipo de animación y el ritmo, NO sus personajes, historias, textos ni voz: los nuestros son propios.
- Un plano nuevo cada 1-3 segundos: general, primer plano, detalle. Gestos exagerados, miradas entre personajes y movimiento siempre.
- Voz de narrador grave y seca, frases muy cortas (unas 155 palabras por minuto) y personajes que interrumpen con otra voz (`locutor`, `tono` y `velocidad` por línea en `guion.json`). Los diálogos inventados son chistes evidentes, nunca datos. Sin palabrotas.
- Rótulo de color arriba y subtítulo con la palabra activa resaltada. Que el rótulo no tape caras.
- SEÑA DEL CANAL, en todos los shorts desde el 009 (petición del usuario, 29-12-2026): `<Cafe niveles mancha boton hasta />` de `lib/Cafe.tsx`, después de las escenas.
  - `mancha`: 0,9 s de café tapando la pantalla con el nombre del canal, en el cambio de escena del segundo 9 o 10 (desde el 011; hasta el 010 iba en el 1,5 y tapaba la historia justo cuando la gente decide si se queda), haciendo de cambio de plano. La barra sale después de la mancha. La voz NO para. Sonido fijo, siempre igual: `glass/set` y `splash/small` 0,2 s después de empezar.
  - `niveles`: barra vertical «LOCURA» a la izquierda, con la taza echando café desde arriba. Se llena POCO A POCO, sin saltos (4-6 puntos [segundo, nivel]), y llega al 100 % en lo más absurdo. En temas con muertos no pasa del 60 %.
  - `boton`: la taza salta sobre SUSCRÍBETE (2,6 s) hacia el 65-80 %, sin rótulo a la vez. Sonidos: `jump/soft` 0,3 s y `success/rise` 0,9 s después.
  - `like` (desde el 009, petición del usuario): 1,3 s de pulgar «¿LOCURA? ¡LIKE!» cuando la barra llega al 100 %. Nunca a la vez que el botón ni que un rótulo (ocupa y 285-430), y al menos 3 s después o antes del botón. En temas con muertos, no se pone. En inglés, `<Pulgar texto="FOOLED YOU? LIKE!" />` justo después de la mentira.
  - Orden que encaja con 30 s (011): premisa 0-3,9; grito 3,9-6; mancha 9; barra al 100 % y like en el 14; botón en el 22; vuelta a la primera escena en el 28. Una mejora que pide el usuario va en el SIGUIENTE vídeo que salga, aunque esté ya programado y haya que rehacerlo.
  - `hasta`: segundo en que vuelve la escena del principio, para que el bucle no tenga corte.
  - Hueco de la barra: x 0-210, y 440-1290. Que no tape caras.
- Narrador: `super:8`, `velocidad` 1.12, `tono` 1 (Supertonic 3): la voz libre más parecida a la referencia de 29 comparadas; la segunda, `super:9`. Bajar el tono la aleja. Dice bien "Wojtek" sin cambiar la grafía. El usuario descartó `piper:davefx` como narrador.
- El usuario eligió esta voz (la "D") el 23-12-2026 y pide que suene menos a IA y más fluida. En cada guion:
  - Escribe como se habla: "pues", "y claro", "total, que", preguntas al espectador. Léelo como si lo contaras en un bar; fuera frases de enciclopedia.
  - Mezcla frases de 2-4 palabras con otras de 12-15. Las que van seguidas, juntas en la misma línea para que la entonación no se corte.
  - `pausa` por línea (segundos): 0.03-0.08 si la idea sigue, 0.3-0.5 antes del chiste o del dato fuerte. `velocidad` por línea: 1.05 en lo serio, 1.2 en lo atropellado.
  - Genera 2 versiones de las frases que salgan raras al transcribirlas y quédate con la mejor.
- Voces de Google (petición del usuario, 26-12-2026: en cada vídeo, sin API, sin conectores y sin pedirle claves). Se generan en https://aistudio.google.com/generate-speech con su Chrome. Narrador, Elio (elegida por el usuario el 26-12-2026); personajes, Finn o Enzo. El usuario autorizó ese día usar su PC y su Chrome para sacar las voces cada vez que haga falta. Este chat corre en la nube y no llega a su Chrome:
  - Escribe el guion y prepara `guion-voces.txt` en la carpeta del vídeo (estilo, muestra y bloques; modo de dos voces).
  - Si la app de escritorio está abierta, crea con `start_session` (target `local`) una sesión en su PC que genere los audios con Claude in Chrome; él la inicia con un clic. OJO: el 26-12-2026 esa tarjeta se abrió en la nube y no pudo hacer nada. Antes de darla por buena, mira con `list_sessions` y `list_events` si ha funcionado. Si no, que saque los audios él a mano, con los textos listos para copiar y un paso cada vez.
  - FUNCIONÓ el 26-12-2026: el usuario abrió en la app de escritorio una sesión nueva en modo Local, le pegó el encargo de `referencias/VOCES.md` y ella sola generó los 8 audios y los subió. Deja los guiones de 2-3 vídeos adelantados para que los saque de una vez.
  - El usuario no quiere copiar textos ni sacar los audios él: el encargo para una sesión LOCAL en su PC está en `referencias/VOCES.md`, y entrega en la carpeta `voces/` de cada vídeo. Haz `git pull` y mira ahí antes de montar.
  - Él arrastra los audios a este chat: mídelos, cuadra las escenas y monta aquí. La primera vez, muestra corta y esperar su sí.
  - Cuando lleguen: `.cache/venv/bin/python scripts/cuadrar.py CARPETA audio1 audio2...` (un audio por capítulo; un short, uno solo) y luego `scripts/voz.py CARPETA --fondo`. `cuadrar.py` transcribe y avisa con REVISAR de lo mal leído: pide otra toma de ese bloque.
  - Desde el 27-12-2026, todos los vídeos salen con las voces nuevas (decisión del usuario). La voz D ya no se usa sin preguntarle. Si faltan los audios del día siguiente, avísale la víspera con el mensaje para la sesión de su PC; si aun así no llegan, pregúntale antes de publicar.
- Otras voces para personajes: `piper:davefx` (CC0), `piper:sharvard` (CC BY 3.0: añadir "Voz: Sharvard corpus, CC BY 3.0" en la descripción si se usa). Nunca clonar la voz de otra persona.
- Objetos y personajes nuevos que sirvan para otros vídeos, a `lib/m3d.tsx`. Bigotes con puntas, nunca cuadrados. Renderizar 35 s tarda unos 7 minutos: lánzalo en segundo plano.

## Efectos de sonido (earshot, revisado el 23-12-2026)
- En `guion.json`, por frase: `"efectos": [["a church bell", 0.4, 0.5]]` = petición en inglés (o id, como `step/pebbles`), segundos desde el inicio de la frase, volumen. `scripts/voz.py` los crea y los mezcla en `fondo.wav`. Son libres para uso comercial y sin atribución.
- Volumen 0.2-0.6; con 1 satura. Pocos: 1 por escena como mucho, solo donde se ve la acción, y nunca tapando una palabra importante.
- Lee lo que imprime: si dice `makes no X` o `not understood`, ha puesto otra cosa; pide otro sonido o quítalo. Catálogo: `.cache/venv/bin/earshot sounds --search PALABRA`.
- Comprueba cada efecto con `scripts/escucha.sh match sonido.wav "a church bell"`: `strong` vale; con `no match`, cámbialo. `weak` es dudoso (una campana correcta salió así).
- Con el MP4 terminado, `scripts/escucha.sh timeline video.mp4`: volumen, silencios raros, golpes que no caen en su corte (`NO HIT`) y tramos donde no reconoce voz. Es una pista, no un oído: no juzga la pronunciación, la gracia ni si queda bonito. La voz se sigue comprobando con el transcriptor, y al usuario se le sigue diciendo que no has oído el audio.
- La primera ejecución instala unos 7 GB y tarda unos minutos: lánzala en segundo plano al empezar.
- Imágenes libres para collages y vídeos largos: `https://api.openverse.org/v1/images/?q=...&license=cc0,pdm`. Sin registro limita mucho las búsquedas (el 23-12 rechazó todas). Comprueba siempre la licencia en la página original. Si está bloqueado, sigue sin ella.
- La versión está fijada en `scripts/preparar.sh`; antes de cambiarla, revisa el código.

## Publicar
- El usuario autorizó el 22-12-2026 publicar los shorts nuevos de este canal sin aprobar cada uno. Vale solo para estos shorts, en el YouTube y el TikTok de Historias con Café.
- Deja al menos 4 horas entre enviarle el vídeo y la publicación, para que pueda pararlo. Si dice que no, pásalo a borrador (`draft: true`) enseguida.
- Si queda una duda seria (dato sin confirmar, voz mal transcrita, dibujo confuso, tema delicado), NO lo programes así: corrígelo o cambia de tema (ver "Autonomía total").
- Hora: cada red a su mejor hora, aunque no coincidan (decisión del usuario, 23-12-2026). Consulta en Metricool los valores de ese día para cada red, por separado, y elige la hora más alta que respete las 4 horas. Cuando haya estadísticas propias suficientes, mandan ellas.
- YouTube se programa con la subida propia (ver "Subida propia a YouTube"); TikTok, con Metricool (conector), marca con YouTube y TikTok de Historias con Café, hora de Madrid.
- El vídeo se pasa con `https://raw.githubusercontent.com/rafadaerazo/automatizacion-youtube/main/shorts/NNN-nombre/NNN-nombre.mp4`.
- YouTube: `type: short`, `privacy: public`, `madeForKids: false`, categoría `EDUCATION`. TikTok: `isAigc: true` y `title` obligatorio (vale el de YouTube).
- Textos (petición del usuario, 22-12-2026: descripciones trabajadas y con hashtags). Escríbelos para cada vídeo, nunca copiados del anterior:
  - Título de YouTube: menos de 60 caracteres, gancho y palabra clave al principio, sin destripar el final. Sin hashtags.
  - Descripción de YouTube: primera frase con gancho y las palabras que la gente buscaría (nombre, lugar, año); 2-3 frases con un dato que no salga en el vídeo, también contrastado; una pregunta fácil de contestar; "Fuentes:" con 2 enlaces; al final 3-5 hashtags.
  - TikTok: texto distinto al de YouTube, 1-3 frases con gancho, palabras clave y pregunta; máximo 5 hashtags (límite de TikTok).
  - Hashtags: 2 del tema concreto (#Wojtek, #SegundaGuerraMundial), 1-2 del nicho (#Historia, #Curiosidades) y #HistoriasConCafé. Nada de #fyp, #viral ni etiquetas que no tengan que ver.
  - Tono animado y cercano, como quien cuenta un cotilleo: frases cortas, humor y líneas separadas, nada de estilo enciclopedia. Emojis si aportan: 2-4 por texto, relacionados con el tema, nunca en fila. En temas con muertes, humor con cuidado y menos emojis.
  - Apunta en `ESTADO.md` los hashtags usados para comparar resultados en el resumen semanal.
- Miniatura en TikTok (31-12, queja del usuario: no salían): la cuenta es personal y TikTok ignora `videoThumbnailUrl` sin avisar. Tras el render final, `scripts/tiktok.sh shorts/NNN-nombre` crea `NNN-nombre-tiktok.mp4`, con la miniatura en los últimos 6 fotogramas, y dice el `videoCoverMilliseconds`. En Metricool se programa ESE vídeo, con ese número y sin `videoThumbnailUrl`. YouTube sigue con el MP4 normal y su miniatura aparte. No pasar la cuenta a Business: quedaría fuera del programa de pagos de TikTok.
- Nada de Buffer ni otros gestores (decisión del usuario): Metricool hasta agotar su límite mensual.
- Después, actualiza `ESTADO.md` y añade el short a `referencias/ENLACES.md` (`pendiente`): la tarea del PC lo enlaza con el último vídeo largo.

No puedes oír el audio: dilo siempre. Comprueba la voz con un transcriptor (p. ej. sherpa-onnx con Whisper small, en GitHub) y corrige lo que salga mal.

## Vídeo largo semanal (petición del usuario, 23-12-2026)
- Uno por semana, solo en YouTube: horizontal 1920x1080, unos 8 minutos, hecho entero por Claude igual que los shorts. Se prepara el sábado y sale el domingo a la mejor hora. Mismas normas de datos, voz, revisión y 4 horas de margen.
- Una sola historia contada a fondo, con giros, escenas propias y una pregunta abierta desde el inicio. Nunca una recopilación de shorts ni relleno para llegar a 8 minutos: si da para 6, que dure 6.
- Carpeta `largos/NNN-nombre`, reutilizando `lib/` y `scripts/voz.py`. Renderiza por partes en segundo plano y únelas. Antes del render completo, prueba 20 segundos.
- `scripts/render_largo.sh CARPETA` (una hora o más, en segundo plano; se puede repetir y sigue por donde iba); borrador rápido, con escala 0.5 y otra salida. En `guion.json`: `calma` = capítulos sin percusión; `efectos` admite la palabra en la que suena. `python3 scripts/cola_largo.py CARPETA FECHA` escribe el archivo de `cola/` con los capítulos.
- GitHub no admite archivos de 100 MB o más: mantén el MP4 por debajo de 95 MB sin que se note en la imagen.
- YouTube: `type: video`, `privacy: public`, `madeForKids: false`, `EDUCATION`. Descripción con capítulos (el primero en 0:00), fuentes y hashtags. Miniatura horizontal 1280x720, menos de 2 MB; manda también el prompt para Flow.
- Se sube con la subida propia, así que no gasta publicaciones de Metricool.

## Subida propia a YouTube, sin Metricool (petición del usuario, 23-12-2026)
- `scripts/youtube.py`, que ejecuta GitHub Actions al subir un archivo a `cola/`. Usa tres secretos de GitHub que pone el usuario: `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN`. Nunca se piden por el chat ni se guardan en el repo.
- Claves puestas y comprobadas con el canal real el 23-12-2026: desde el 24-12, YouTube va por aquí. Si una subida falla, usa Metricool para ese vídeo. Nunca por las dos vías a la vez: se duplicaría.
- Primera subida real: el 003, el 24-12-2026, aceptada con `id`. Tras cada hora prevista, comprueba que se haya publicado (`datos/youtube.json` solo muestra los públicos).
- El script se niega a subir si las claves no son del canal. Para probarlas sin publicar: `cola/000-prueba.json` con `{"comprobar": true}`; bórralo después.
- Programar: crea `cola/NNN-nombre.json` (formato al principio del script), commit y push. A los pocos minutos, `git pull`: si tiene `id`, está subido en privado con su hora; si tiene `error`, corrígelo o usa Metricool.
- Miniatura: el script espera a que YouTube procese el vídeo y luego la pone; antes de eso la vertical no se aplicaba (pasó con el 003). Comprueba que `miniatura_puesta` incluye `shortsAspectRatio` y, ya publicado, mira la imagen real de la pestaña Shorts: la dirección `sardefault.jpg?...` que sale en el HTML de `youtube.com/@Historiasconcafeyt/shorts` (`oar2` y `frame0` son fotogramas automáticos, no sirven). Dentro del visor de Shorts nunca se ve la miniatura.
- "Páralo": añade `"parar": true` al mismo archivo, push y comprueba que aparece `parado`.
- Prueba tras cambiar el script: `python3 scripts/test_youtube.py`.
- TikTok no deja publicar en público a apps de uso privado: sigue con Metricool, que así dedica sus 20 publicaciones al mes solo a TikTok.
- Reparto en TikTok (el usuario confirmó Metricool para TikTok el 23-12-2026; le preocupa que se agote): el límite se renueva cada mes natural. Antes de programar, cuenta las publicaciones del mes. En diciembre caben todas. Desde enero, como mucho 5 por semana y 20 al mes, en los días con más actividad según Metricool. Nunca gastar las 20 a principios de mes.
- Los días sin TikTok: YouTube sale igual, y al usuario se le manda el vídeo con el texto de TikTok listo para copiar, por si quiere subirlo a mano. Sin insistir.
- Si Metricool cambia o quita su plan gratuito, avisa enseguida; el plan B son los borradores de TikTok con una app propia (llegan sin texto y publica el usuario). No contratar nada.

## Segundo canal, en inglés: "One Text Lies" (27-12-2026)
- Nombre: One Text Lies. Foto y banner: `pilotos/marca-en/` (`marca.cjs` los dibuja); los pone la tarea del PC con `referencias/CANAL_EN.md`, donde apunta el @.
- Formato, decisiones y fuentes: `pilotos/NICHO.md`. Primer vídeo: `pilotos/popup-titanic`. Voces: la misma tarea del PC, con el guion en inglés en `guion-voces.txt`.
- YouTube: misma subida propia, con la cola en `cola-en/`, el secreto `YT_REFRESH_TOKEN_EN` y el @ del canal en `YT_CANAL` (en `youtube.yml` y `datos.yml`; puesto el 28-12-2026: `@onetextlies`; clave puesta y probada ese día). Al conectarlo, prueba primero con `cola-en/000-prueba.json` y `{"comprobar": true}`.
- Miniatura con título SIEMPRE, también en inglés (aviso del usuario, 30-12-2026: Londres salió con un fotograma sin título). Se hace con `Portada` (ejemplo en `pilotos/popup-londres`): escena clara, 3 palabras gigantes y cinta roja «1 OF 5 TEXTS LIES».
- Desde el 28-12-2026 se puede publicar sin pedir su visto bueno (ver "Autonomía total"). Antes, el canal tiene que estar conectado; envíale cada vídeo 4 horas antes.
- Metricool gratis solo admite una marca, que ya usa el canal español: el TikTok en inglés lo sube él a mano.

## Facebook (petición del usuario, 23-12-2026)
- Cada short, también como reel en la Página de Facebook del canal, automático y sin Metricool: `scripts/facebook.py`, mismo sistema que YouTube, con `cola-fb/NNN-nombre.json` y el secreto `FB_PAGE_TOKEN`, que pone el usuario.
- NO ACTIVO (23-12-2026): el canal de Facebook es un perfil, no una Página, y Facebook no deja publicar en perfiles por API. El usuario no quiere crear una Página. No crees archivos en `cola-fb/`: envíale el texto de Facebook junto a cada short para que lo suba él.
- Los reels por esta vía duran de 3 a 90 segundos. El vídeo largo, solo en YouTube.
- Texto propio, distinto al de YouTube y TikTok: 1-3 frases con gancho y pregunta, 3-5 hashtags. Hora: 18:00 salvo que haya datos propios.
- "Páralo": `"parar": true` en su archivo; borra el reel programado. Sin miniatura propia por ahora: se ve el primer fotograma o el que elija Facebook.

## Estadísticas propias (23-12-2026)
- `datos/youtube.json` se actualiza solo cada mañana (`scripts/datos.py`): visitas, me gusta, comentarios y suscriptores. Léelo tras el `git pull` antes de cada guion y en el resumen semanal. Para actualizarlo al momento: cambia el contenido de `datos/leer`, commit y push.
- Permiso de estadísticas avanzadas activo desde el 23-12-2026: incluye vistas interesadas, duración media, porcentaje visto, suscriptores ganados y `retencion` (pares [parte del vídeo, espectadores que quedan]; más de 1 = lo repiten). YouTube tarda 1-3 días en darlas para un vídeo nuevo. Si vuelve a salir `aviso`, la clave o el permiso han fallado: avisa al usuario.
- El canal tenía vídeos desde septiembre de 2026: compara los nuevos con ellos y no repitas sus temas.
- Revisión diaria (petición del usuario, 23-12-2026), antes de escribir el guion: compara `datos/youtube.json` y `datos/historial.csv` con el día anterior y mira TikTok en Metricool. Busca qué crece, qué se para, dónde se va la gente (retención) y qué temas, duración y comienzos funcionan. Saca UNA mejora concreta, aplícala al vídeo de ese día y apúntala en `MEJORAS.md` con el dato que la justifica; al día siguiente, comprueba si funcionó. No saques conclusiones firmes de uno o dos vídeos ni cambies varias cosas a la vez.
- Al usuario, un resumen de 3-5 líneas con el short: suscriptores, visitas nuevas, qué va mejor y peor, y qué cambia hoy. Sin adornar los malos datos.
- Compara vídeos a la misma edad (24 h, 3 días, 7 días), no uno nuevo con uno de hace meses. No decidas un cambio de estilo por la retención de las primeras horas: espera al menos 3 días y varios vídeos del mismo estilo.
