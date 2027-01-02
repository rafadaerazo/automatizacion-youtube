# Canal nuevo: qué sabemos (27-12-2026)

## El formato "número desconocido"
- Funciona ahora en TikTok: 3,1 M de visitas (excursión con un profesor despedido), 1,6 M y 1,3 M (socorrista), 847.000 (zoo), según https://www.atlascloud.ai/blog/tips/rule-horror (blog comercial, sin enlaces a los vídeos: sin verificar). No cita versiones históricas.
- Mecánica: cada regla CONTRADICE lo que ves y obliga a decidir de quién te fías. Un segundo contacto conocido lleva la contraria. Corta antes de la explicación.
- Fallo del primer piloto (`titanic/`): las reglas eran consejos lógicos, así que no había duda. Genérico.

## Lo nuestro
Reglas que parecen una locura, pero que pasaron de verdad, y UNA inventada: "¿cuál es la mentira?". Es la pregunta para los comentarios.
Datos de `popup-titanic/`:
1. John Jacob Astor: "We are safer here than in that little boat" (https://en.wikipedia.org/wiki/Sinking_of_the_Titanic).
2. El Californian vio los cohetes y no acudió (conclusión de las dos investigaciones; hay quien discute que fuera ese barco): https://en.wikipedia.org/wiki/SS_Californian
3. El panadero Charles Joughin tiró unas 50 sillas para que sirvieran de flotador: su declaración, https://www.titanicinquiry.org/BOTInq/BOTInq06Joughin01.php
4. INVENTADA: el mensaje del padre.
5. Bote plegable B, del revés: unas 30-35 personas se subieron a él (https://en.wikipedia.org/wiki/Lifeboats_of_the_Titanic).

## Dinero
- Shorts, dólares por 1.000 visitas ya descontada la parte de YouTube: EE. UU. 0,328; Reino Unido 0,166; Brasil 0,045; México 0,040. Sin dato de España, Argentina ni Colombia. Datos internos de una empresa: https://air.io/en/monetization/what-rpm-can-you-expect-from-shorts-in-2026
- Con eso, el idioma pesa más que el nicho.

## Skills revisadas (se pierden al reiniciar la máquina; se copian a ~/.claude/skills)
- Sí: iart-ai/tiktok-video-skills@51e1a78 `short-form-video`; guia-matthieu/clawfu-skills@4108f5c `sound-design-film`; remotion-dev/skills@2d81424 `remotion-best-practices`.
- No: `short-form-video-script` (empuja a otro gestor de publicación), `viral-tiktok-hooks` (para vender productos), `motion-design` de LottieFiles (botones y webs).

## Decisión del usuario (27-12-2026)
Canal nuevo en INGLÉS, en un canal que ya tiene (era de stickman, 1 vídeo). Quiere un estilo original y opciones para elegir. Historias con Café sigue en español.

## Propuesta "One Text Lies" (`popup-titanic/`)
- Un libro desplegable antiguo se abre en una noche real. Un móvil, lo único que no es de papel, recibe 5 mensajes: 4 cuentan algo que pasó de verdad y 1 miente. Lengüetas TRUST / LIE para que el espectador elija. Al final se dice cuál mentía y queda abierto quién escribía.
- "¿Sobrevivirías al Titanic / a Pompeya?" en primera persona ya está muy hecho en TikTok. Historia en libro desplegable: no la encontré en dos búsquedas el 27-12-2026 (no prueba que no exista; cuttune.app vende un estilo "pop-up book").
- Motor en `src/papel.tsx`: `recorte` (figura con canto), `hoja` y `Libro` (páginas con mecánica real). Cada vídeo: escenarios, figuras y mentira nuevos; no cambiar solo los nombres (norma de contenido repetitivo de YouTube).
- Prueba: 10-15 vídeos antes de juzgar. Mirar el porcentaje que se queda en vez de deslizar y la retención, comparados entre ellos.

## Para el segundo vídeo de One Text Lies (28-12-2026)
- El usuario notó que en el Titanic la voz nunca dice que uno de los mensajes es mentira ni explica los botones TRUST / LIE: solo se ven. En el siguiente, decirlo en la apertura con pocas palabras («Five texts. One is a lie.») y que un botón se pulse en cada mensaje.
- Segundo vídeo: `popup-londres` (Gran Incendio, 1666). Verdad: el alcalde Bloodworth y su frase (original: «A woman might piss it out»; suavizada), la familia del panadero por la ventana, el queso de Pepys, volar casas para cortar el fuego. MENTIRA: la 4, refugiarse en San Pablo (lo creían seguro; ardió con sus andamios de madera). Una mano pulsa TRUST o LIE en cada mensaje.
- Londres (popup-londres): 35 s, publicado el 30-12-2026 hacia las 00:40 de Madrid (18:40 en Nueva York) a petición del usuario, por `cola-en/002-londres.json`. Comparar con el Titanic a las 9 h (265 visitas y 3 me gusta) y a los 3 días. Novedades: cara gritando en el fotograma 0, la voz explica el juego («Five texts. One is a lie»), una mano pulsa los botones, y pulgar de me gusta tras la mentira. Render a calidad final: 22 min.
- Fuentes de Londres: Wikipedia (Bloodworth, familia del panadero, San Pablo, pólvora) y el diario de Pepys del 4-9-1666 («I my Parmazan cheese»).
- Londres, dato del usuario a los pocos minutos (30-12, 00:50): 110 visitas y 7 me gusta (6,4 %; el Titanic, 3 en 279, un 1,1 %). Falta ver si aguanta a las 9 h y a los 3 días.
- Londres a las 14 h (Studio, 30-12): 1.031 visitas, 579 interesadas, 54,4 % se quedó, 22 s de 36, 17 me gusta, 0 compartidos. Titanic: 290 visitas en día y medio.

## Tercer vídeo: `popup-maraton` (maratón olímpico de San Luis, 1904)
- Más corto que Londres (unos 30 s) porque allí se perdía gente por el camino. MENTIRA: la 3 (en los dos anteriores fue la 4: no repetir número).
- Verdad: Lorz subió a un coche a las 9 millas y casi le dan el oro; Carvajal comió manzanas podridas, se durmió y acabó cuarto; a Taunyane un perro (o varios, según la fuente) lo desvió cerca de una milla y acabó noveno; a Hicks, el ganador, le dieron estricnina (matarratas corriente) con brandy y huevo. Casi no hubo agua, para estudiar la deshidratación (Sullivan): las fuentes discrepan entre uno y dos puntos, así que no se da número. 32 salieron y 14 llegaron.
- En la descripción, aclarar que la estricnina es un veneno y casi lo mata. Miniatura con `Portada`.

### Maratón: publicado el 31-12-2026 a la 01:15 (Madrid), 19:15 en Nueva York
- https://www.youtube.com/shorts/HnIXI5MzFto. 30 s (Londres, 36): voz de Elio con las pausas recortadas de 37 a 30 s; mismas palabras.
- Cambios frente a Londres: otra mentira (la 3), menos pausas, música nueva (galop de Offenbach) y miniatura con título desde el primer minuto. A comparar a las 24 h: 1.031 visitas, 54,4 % se quedaron, 61 % visto.
- Las voces se pueden lanzar desde el MÓVIL (funcionó el 31-12): app de Claude, Código, sesión nueva en DESKTOP-69TOJQ0 / automatizacion-youtube, con el PC encendido. Tardaron unos 5 minutos.
- Maratón, Studio a las 14 h (31-12): 181 visitas, 36,8 % se quedó (Londres, 54,4 %). La hora era casi la misma: falló la premisa. Nadie teme «no llegar a la meta».

## Cuarto vídeo: `popup-vesubio` (Vesubio, 79 d. C.)
- Por qué: todo el mundo lo conoce y la amenaza se ve en el fotograma 0 (volcán reventando). Dice que la mentira MATA, como Londres. MENTIRA: la 2 (antes: 4, 4 y 3).
- Verdad: almohadas atadas a la cabeza; el almirante Plinio el Viejo fue a socorrer a su amigo, se bañó, cenó y durmió, y lo oyeron roncar; el mar retrocedió y dejó animales en seco (los tres, en las cartas de Plinio el Joven); 81 panes en el horno de Modesto, hallados en 1862 (no se sabe si se estaban cociendo). Mentira: unas 300 personas se refugiaron en los cobertizos de barcas de Herculano y murieron allí. No es Pompeya: decirlo en la descripción.
- «¿Sobrevivirías a Pompeya?» en primera persona está muy visto: que se note el libro y la mentira desde el principio. Sin cuerpos ni moldes de víctimas.
- Programado: 2-1-2027, 00:15 de Madrid (18:15 en Nueva York), `xRmJvS3CezE`. 41 s, más largo que Londres (36) y el maratón (30): mirar el porcentaje visto. Música: «En la gruta del rey de la montaña» (Grieg, dominio público), acelerando hasta el sello. El like va con los ronquidos, no justo después de los muertos.

## Idea de tercer canal (usuario, 1-1-2027): locuras de construcciones y «¿qué pasaría si...?»
- Prueba: `shorts/019-abu-simbel` (pasó a Historias con Café el 2-1-2027; antes `pilotos/maqueta-abu-simbel`, 29 s) y sin canal abierto. Maqueta sobre una mesa de taller, mano gigante con jersey rojo, fichas de madera, movimiento a 12 imágenes por segundo, desenfoque de miniatura y subtítulos de etiquetadora. Nada de Roblox ni Minecraft: muy visto.
- Voz provisional libre (`super:9`); la buena (Elio), cuando la tarea del PC saque `voces/`.
- Plan propuesto: probar antes un tema de construcciones en Historias con Café y abrir canal solo si rinde más.
- Datos: más de mil bloques (las fuentes dan 1.035 o 1.042) de 20 a 30 toneladas, 65 m más arriba, sierras de mano. El segundo coloso ya estaba roto desde la Antigüedad.
- «Sierran» y «serraron» se oyen como «cierran» y «cerraron» con seseo (media audiencia): el guion para Elio ya dice «cortan» y «cortaron». Con la música a 0,1 no se entendía la voz: 0,05, y el fondo a 0,22.
- Respuesta del usuario (1-1-2027): la maqueta le gusta, pero la ve del estilo del canal que ya hay y quiere más originalidad. Abu Simbel puede ir en Historias con Café: previsto el 5-1 si llega la voz de Elio. El canal nuevo lo quiere de INGENIERÍA o ARQUITECTURA, animado, bonito y con humor infantil.
- Propuesta enviada, SIN decidir: el edificio es el protagonista (cara y patas), en un plano azul de arquitecto que cobra vida; tres soluciones absurdas que fallan y, al final, la real. Primer caso: la torre de Pisa (contrastar los datos). Humor tonto, pero público general: no marcarlo ni hacerlo como contenido para niños.
- Idea del usuario (1-1-2027): que sea un NOTICIARIO de televisión. Hecho: `pilotos/noticiero-pisa`, «El Ladrillazo», telediario de edificios. Presenta un ladrillo con corbata y bigote; el edificio es la noticia y habla; obreros ladrillo. Dibujo plano en SVG (sin 3D) sobre plano de arquitecto, línea temblando, subtítulos en el rótulo de la tele y teletipo con chistes. El final entra en la pantalla del plató y enlaza con el primer fotograma.
- Las soluciones que fallan son REALES (1934: 361 agujeros y 80 t de cemento, se inclinó más; 1995: congelar el suelo). Buscar siempre casos así: dos intentos reales que salieron mal y uno que funcionó.
- Sin publicar y sin canal. Ya lleva las voces de Elio y Finn (llegaron el 1-1). Falta que el usuario diga si le gusta.
- Cambios que pidió el usuario (1-1-2027, noche): la torre NO habla y fuera sus chistes («muy malos»); el ladrillo no le cuadra: quiere un presentador que se reconozca nada más verlo, música característica y que el vídeo abra con el presentador dando la noticia antes de pasar a la historia. Puede regrabar voces.
- Hecho: `pilotos/palomo-pisa`, «PALOMO INFORMA». Presentador: Palomo (palomo gordo, tupé y corbata rojos, ojos naranjas), cabecea al compás. Estructura fija: plató con el titular bomba → cartel «Palomo informa» con el arrullo de cuatro notas (sintonía propia, `musica.py`) → intentos reales sobre el terreno → el palomo deja «su firma» encima del monumento → plató y vuelta a empezar. Obreros: palomos con casco. Nadie más habla. Teletipo con datos reales, sin chistes.
- No usar la melodía de «Cucurrucucú paloma» (tiene derechos). Nombre «Palomo Informa»: SIN comprobar si está libre en YouTube/TikTok.
- `montaje.py` corta la voz antigua de Elio (vista previa). Con `voces/1.wav` nuevo: poner en guion.json los textos de guion-voces.txt (sin «mudo»), `cuadrar.py`, `musica.py`, `voz.py --fondo` y render.
