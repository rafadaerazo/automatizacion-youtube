# Qué mejorar en cada short

En cada vídeo nuevo, aplica al menos una mejora de esta lista y apunta el resultado.

## Voz (petición del usuario: más natural)
- Probar `velocidad` 0.98-1.04 en vez de 1.08 y variar las pausas según la frase.
- Escribir como se habla: frases cortas, preguntas, comas donde se respira.
- Comparar los locutores `em_alex`, `ef_dora` y `em_santa`.
- Si Kokoro se queda corto, proponer una voz de pago (p. ej. ElevenLabs) antes de contratar nada.

## Imagen
- El tercio inferior queda vacío: bajar o agrandar la tarjeta.
- Más movimiento dentro de cada escena y cambios de plano más rápidos.
- Evitar subtítulos de una sola palabra suelta ("HORA.", "CAMIÓN,").

## Aprendido
- 001: la palabra "emús" al final de frase la transcribió mal el comprobador; revisar siempre los finales.

- 002 (primer short 3D): para revisar rápido, renderizar una secuencia con `--sequence --every-nth-frame=18 --scale=0.25` y montar una hoja. Dejar la cabeza de los personajes por debajo del rótulo (que ocupa y=245-370).
- 002 dura 45 s, algo más de los 30-40 previstos: comparar retención con el 001 y acortar si cae.
- Pendiente: manos con dedos y más objetos de fondo.

- Retención en YouTube (23-12): el 001 (33 s) se vio de media 35 s, más del 100 %; el 002 (45 s), 20 s, un 44 %. El 002 tuvo más me gusta por visita, pero retuvo mucho peor. Cambiaron a la vez duración, estilo, voz y tema: no se sabe cuál pesa más. En el 003 se mantienen el 3D y la voz y se acorta a 25-32 s, para aislar la duración. Si con eso sigue baja, revisar ritmo y voz.

- Retención de los shorts anteriores (leída el 23-12), porcentaje medio visto: Pasteles (49 s) 129 %, 38 minutos (61 s) 95 %, orina en Roma (73 s) 76 %, mentira de la II Guerra (61 s) 75 %, primer asesinato (57 s) 55 %. Vídeos más largos que el 002 retuvieron mucho mejor, así que la duración sola NO explica su 44 %: sospechar también del arranque, el ritmo, la voz o el 3D. En todos, la mayor caída está en el primer 30 %.
- Al salir la curva del 002 (1-3 días): localizar el segundo de la caída y mirar qué escena y frase hay ahí.
- Largos: se ve de media el 33-39 % (unos 2 minutos). La caída fuerte llega antes del 30 %: poner la pregunta y lo mejor en los primeros 30 segundos, sin presentación.

- Estilos que mejor retuvieron (fotogramas públicos, 23-12): Pasteles, ilustración antigua realista (Flow + ElevenLabs, de pago por créditos: no repetir); 38 minutos (95 %) y 001 emús (106 %), collage de papeles, mapas y recortes, que se puede hacer gratis. Alternativa si el 003 en 3D baja del 60 %: proponer al usuario un collage animado con el humor y la voz actuales, comparando los dos.

- Ganchos (hipótesis, sin demostrar): 001 y 002 empezaban los dos por el final. El 001 ("declaró la guerra a unos pájaros. Y perdió") deja abierto cómo pudo perder; el 002 ("alistó a un oso") ya cuenta toda la gracia. Puede explicar parte de la caída del 002.

- Revisión del 24-12 por la mañana: el 001 sigue creciendo solo (YouTube, de 1.034 a 1.302 visitas en una noche) y el 002 se ha parado (de 1.238 a 1.272). Encaja con su retención (106 % frente a 44 %). Cambio del 003: 31 s en vez de 45, la gracia en el segundo 10 y un final que lleva a la primera pregunta. Se añadieron también 3 efectos de sonido a petición del usuario. Comprobar a las 24 h con el 001 y el 002 a la misma edad.
- 003: para la ropa civil, `Vecino` (sin bolsillos militares). Un pañuelo claro parece una calva: usar color fuerte y que asome el pelo.

- Revisión del 25-12: a la misma edad (unas 16 h y media), el 003 lleva 1.250 visitas y el 002 llevaba 1.272: acortar a 31 s no ha dado más visitas. Me gusta, 11 frente a 20. Los tres primeros shorts nuevos se quedan entre 1.250 y 1.310: parece el tamaño del primer reparto de YouTube, y pasar de ahí depende de la retención. Curva del 003 y del 002, aún sin datos.
- Curva del 001 (primera disponible): la mayor caída está entre los segundos 5 y 13, de 1,50 a 1,02, justo en las dos frases con cifras ("20.000 emús", "dos ametralladoras y 10.000 balas"). Mejora del 004: ninguna cifra ni explicación entre los segundos 5 y 13; ahí van una acción y un chiste ("¡Otra, otra!"). Comprobar en su curva si la caída de ese tramo es menor.
- 004: `lib/m3d.tsx` tiene ya soldados de 1914, sacos, abeto con velas, nieve, alambrada, fusil, tijeras y carteles. Un objeto en la mano se ve mejor colocado en la escena y con el brazo estirado hacia él (`alcanza`, en el 004).
- Para revisar varios fotogramas: empaquetar una vez con `npx remotion bundle` y sacar los `still` de esa carpeta. Varios `scripts/render.sh` a la vez se pisan la caché y se cuelgan.
- Revisión del 26-12: 97 suscriptores (igual). A las 16 h y media, el 004 lleva 1.288 visitas y 24 me gusta (003: 1.250 y 11; 002: 1.272 y 20): mismas visitas, más me gusta. TikTok, páginas públicas: 001, 727; 002, 716 y 29 me gusta; 003, 781 y 9; 004, 728 y 18.
- Curva del 002 (45 s; se ve el 45 %, 20 s de media): la gran caída va del segundo 5 al 10, de 1,0 a 0,53, en "Irán, 1942. Unos soldados se encuentran un cachorro huérfano" y la frase siguiente. El 001 (33 s) cae en el mismo sitio, pero menos. Los dos fallan igual: tras el gancho, la segunda frase vuelve atrás a poner el contexto (fecha, lugar, cifras). Mejora del 005: la segunda frase CONTESTA al gancho con una acción ("Fácil: te haces pasar por...") y la fecha y el lugar van solo en el rótulo. Comprobar en su curva los segundos 3 a 10.
- 005: `lib/m3d.tsx` tiene ya `Trajeado` (fedora, bombín, chistera), `Eiffel`, `Paris`, `Farola`, `Maleta`, `Billete` y `alcanza`. Un objeto con texto, por encima del subtítulo (y < 1330). Un muñeco asomado a una ventanilla: solo cabeza y brazos, por delante de la pared.

- Diagnóstico del 27-12 ("no pasa de 1.000"): 9 de los 13 shorts del canal, antiguos y nuevos, se quedan entre 1.000 y 1.540 visitas, con cualquier estilo, voz o duración, y con retenciones del 46 % al 129 %. La retención sola NO explica el techo. Lo común a todos: vistas interesadas, 40-50 % de las visitas (ojo: las visitas cuentan repeticiones y las interesadas no; el dato bueno es "se quedaron a verlo" de Studio, que la API no da); casi nadie comparte (0-1) ni se suscribe (0-4).
- Público: más del 90 % de las visitas viene del feed de Shorts. Países: México es el primero en 001 y 002 (30 % y 40 %) y EE. UU. en el 003 (46 %); España, un 4 %. El mejor short del canal es el de México (Pasteles, 1.538, 129 %). Hipótesis para la semana del 30-12: temas latinoamericanos.
- Prueba 1 (008): arranque con acción desde el primer fotograma. Prueba 2, después y por separado: hora de tarde en México (01:00-04:00 de Madrid). No cambiar las dos a la vez.

- Studio, 27-12 (capturas del usuario): se quedaron a mirar el 50,8 % en el 002 y el 47,7 % en el 003; 99 % de usuarios nuevos. Confirma que el fallo gordo es el primer segundo. El 007 se rehace con arranque de acción (la portada se rompe y el murciélago salta a la cámara) y final que lanza esa portada: bucle sin corte. Comparar el martes 29 con el 006, que conserva el arranque antiguo. Si 007 y 008 siguen cerca del 50 %, probar otro estilo.

- Revisión del 27-12: 97 suscriptores (igual). A las 16 h y media, el 005 lleva 1.044 visitas y 8 me gusta (004: 1.288 y 24; 003: 1.250 y 11): el más flojo, pero estuvo un rato en privado, así que no se compara limpio. TikTok: 004, 730 y 18; 005, 732 y 12; 11 seguidores.
- Curva del 003 (31 s): se ve el 83 % (26 s de media), frente al 45 % del 002 y el 92 % del 001. Baja poco a poco, sin un escalón como el del 002: acortar y poner acción sí ayuda a que se queden, pero no ha dado más visitas. Sigue apuntando al primer segundo.
- 008: subtítulos con el segundo real de cada palabra (`src/palabras.json`, lo escribe `cuadrar.py`), en vez de repartirlos por longitud. Usarlo en todos. `whoosh/airy` suena fuerte 1,5 s después de empezar: adelantarlo.

- Resumen semanal, 21 a 27-12: 99 suscriptores (+4) y 11 seguidores en TikTok (+1). Los cinco shorts con más de un día suman 6.303 visitas en YouTube, todos entre 1.047 y 1.379. TikTok: 6 vídeos, 4.590 visitas, entre 718 y 898. Ninguna publicación fallida. La semana anterior no hubo vídeos nuevos (273 visitas), así que la comparación dice poco.
- El 006 (Hans) es el que mejor va en TikTok: 898 visitas y 52 me gusta (5,8 %; los demás, del 1,2 al 4,0 %) en menos de un día. Cambian tres cosas a la vez, voz de Google, animal y hora (10:00 en vez de 18:00): no se sabe cuál pesa. El 008 sale también a las 10:00: comparar.
- El 006 en YouTube: 910 visitas y 21 me gusta en 1 h 40 min. Comparar a las 16 h y media con 1.044-1.288 de los anteriores. El largo de la Gioconda lleva 1 visita en 2 h 40 min: YouTube no lo está enseñando; mirarlo a los 7 días antes de decidir si sigue uno por semana.
- Ritmo: mantener uno al día hasta el 10-1 para comparar arranques (007 y 008) y temas latinoamericanos (desde el 009). Si para entonces ninguno pasa de 2.000 visitas, bajar a 4 o 5 por semana y dedicar más tiempo a cada uno.

- 28-12, 03:03: el 006 (Hans) lleva 3.548 visitas y 41 me gusta en 9 h; es el primero que pasa del techo de 1.000-1.540. 102 suscriptores. Novedades frente al 005: voz Elio, segunda frase con acción, animal y 18:00 en vez de 16:00. 007 y 008 llevan Elio y arranque con acción, sin animal y a las 16:00: NO cambiarles la hora, sirven de comparación. Si también despegan, apunta a voz y arranque; si no, a animal u hora. Cacareco (animal) se adelanta al 1-1 y el calendario pasa al 2-1.

- Revisión del 28-12 por la mañana: 102 suscriptores (+5 en un día). El 006 (Hans), a las 15 h, lleva 5.083 visitas y 40 me gusta; los anteriores, a las 16 h y media, entre 1.044 y 1.288. El largo, 12 visitas. TikTok, sin cambios en Metricool (006: 898).
- Curva del 004 (32 s; se ve el 58 %): la caída va del 13 % al 25 % (segundos 4 a 8), de 1,12 a 0,65, como en el 001 y el 002. Mejora del 009: cuatro planos distintos en los primeros 4,6 s y, justo en ese tramo, una pregunta de un personaje y su respuesta sorpresa («El resto está vivo»). Comprobar en su curva los segundos 4 a 8.
- 009: sale a las 18:00 en YouTube, la hora de Hans; 007 y 008, a las 16:00. Es el primero de tema latinoamericano de esta tanda.
- 009: `lib/m3d.tsx` tiene ya `Caballo` (con colores). En el propio short: `Calle` (México colonial), `Canon`, `Urna`, `General`, `Mexicano`, `Curioso`, `Yanqui`, `Tarta`. Si alguien huye tirando de algo, cámara por detrás y caras vueltas hacia ella: de frente, lo que arrastran no se ve.
- 28-12, 12:00: el usuario enlazó el 006 (Hans, 5.083 visitas) con el largo de la Gioconda (12 visitas) como vídeo relacionado. Comparar las visitas del largo el 29-12 y el 3-1 para saber si enlazar sirve.

- Revisión del 29-12, 08:43: 104 suscriptores (+2). Hans, 5.345 visitas y 42 me gusta. Luna (007), 734 a las 16 h y media: se paró a las 5 h (728) y es el más flojo de los nuevos (los otros, 1.261-1.392). Llevaba la misma voz y arranque con acción que Hans, así que eso no basta. Hipótesis: la historia necesita explicación (un bulo de periódico) frente a un animal que se entiende en un segundo; la hora (16:00 frente a 18:00) sigue sin descartar, el 008 lo dirá.
- El largo de la Gioconda, 13 visitas (12 antes de enlazarlo desde Hans): enlazar no ha movido nada en un día.
- Curva del 005 (32 s; se ve el 60,5 %): 1,34 al empezar, 0,98 al 19 % y 0,62 al 34 % (segundos 6 a 11). Poner acción en la segunda frase no arregló la caída.
- Mejora del 010: del segundo 5 al 11 pasa algo nuevo e inesperado (un guanaco se come la constitución y cambia el sitio y la gente). Comprobar en su curva ese tramo. Temas: primero los que se entienden con una sola imagen.
- One Text Lies, Titanic: 265 visitas y 3 me gusta en 9 h, con 2 suscriptores.
- 010: en el propio short quedan `Guanaco`, `Velero`, `Mapa` (Atlántico con ruta), `Mar`, `Salpica`, `Corona`, `Lonko` y `Chileno`, por si hacen falta.

- Repaso a fondo del 29-12, 14:15. TEMAS: los tres vídeos de «guerras ridículas» son los que más se ven enteros (Pasteles 129 %, 38 minutos 95 %, emús 92 %); los de una persona o un personaje, menos (Eiffel 60 %, tregua 58 %, oso 45 %); el baile, 83 %. Ojo: dos de esos tres eran collage y uno ilustración, no 3D, y unas pocas repeticiones inflan la media. Prueba: 6, 7 y 8 de enero, tres guerras ridículas seguidas en 3D. Si pasan del 80 % visto, el tema manda; si no, era el estilo.
- Retener más NO ha dado más visitas hasta ahora: Pasteles (129 %) 1.538 y oso (45 %) 1.308. Los shorts se quedan en 1.260-1.390 salvo Hans (5.354). Mirar cuánta gente se queda en vez de deslizar: vistas interesadas entre visitas, del 46 al 49 % en cuatro y 36 % en el Eiffel.
- TikTok, páginas públicas: Luna 755 visitas y 3 me gusta (0,4 %, el peor); Turco 708 y 14 en 4 h; Hans 904 y 53 (5,9 %). La Luna falla en las dos redes: es el vídeo, no la hora.
- Los 7 shorts nuevos suman 12.646 visitas, 4 comentarios y unos 9 suscriptores: ver no es seguir. Cambio desde el 011: animación de suscribirse (idea del usuario), una sola vez y pasada la mitad. Medir `subscribersGained` por 1.000 visitas (antes: 4 en 6.558, un 0,6) y mirar si la curva cae justo ahí. La pregunta en pantalla para comentarios espera: no meter dos carteles a la vez.

- STUDIO, Hans (006) a las 46 h y media (capturas del usuario, 29-12): 67,2 % se quedó a mirar (oso, 50,8 %; baile, 47,7 %), 0:29 de media de 32 s (93 %), 11 veces compartido, +7 suscriptores, 42 me gusta. 98 % desde el feed de Shorts y 100 % no suscritos. TELE, el 50,2 % del tiempo visto; móvil, 39,7 %. México 29,6 %, EE. UU. 14,2 %, Argentina 10,5 %. 78 % de 25 a 44 años; mitad mujeres.
- CORRECCIÓN: vistas interesadas entre visitas NO sirve para saber cuánta gente se queda: a Hans le sale un 45 %, igual que a los demás, y se quedó el 67 %. Ese dato solo está en Studio.
- Lo que separa a Hans: gente que se queda (67 %) Y lo ve casi entero (93 %). Los emús tenían lo segundo. Hans solo trajo 7 de los 9 suscriptores nuevos.
- Se ve mucho en la tele: textos grandes y nada importante en letra pequeña.
- Ejemplo del usuario para la seña del canal (TikTok @viceworld17, 334.100 visitas y 50.400 me gusta, 80 s): no tiene intro. Medio segundo de primer plano gritando, la pregunta «¿Qué se siente...?» y, siempre, la misma paleta negra y roja, el mismo personaje y un medidor de DOLOR que sube. La seña es algo que se queda en pantalla. Nuestra versión: `lib/Cafe.tsx` (barra vertical de LOCURA que se llena de café, mancha de café de 0,9 s tras el gancho y la taza pulsa SUSCRÍBETE). Estreno: 010, 31-12.

- Repaso del 29-12, 23:03 (104 suscriptores). A las 6 h, Turco 1.044 visitas y 13 me gusta; Luna se quedó en 734. Hans 5.383, 42 me gusta y 11 compartidos (los demás, 0-2).
- DÓNDE SE VAN: la mayor caída en 2 s está en los segundos 4-5 en todos, no en el 10: tregua -35 puntos, oso -30, Eiffel -22, baile -22, emús -20, Hans -17. A partir del 10-12 la curva casi no baja. En los flojos, ese tramo lleva fecha, lugar o explicación; en Hans, una suma que el espectador contesta. Norma nueva en CLAUDE.md («SEGUNDO 4»), desde el 011.
- 30-12, 00:45: el usuario no quiere esperar al 011. Rehechos el 009 (30-12: gancho «¡Oiga, que es mía!», seña, segundo 4 y like) y el 010 (31-12: like añadido). Se pierde la comparación con el estilo antiguo que iba a dar el 009.
- Prueba (desde el 009): segundo 4 + recordatorio de me gusta (1,3 s, `like` en `lib/Cafe.tsx`). Son dos cambios a la vez, pero se miden por separado: la curva en los segundos 4-6 y los me gusta por 1.000 visitas (hasta ahora, entre 8 y 17). Si la curva cae justo en el pulgar, fuera.
- Riesgo: mancha, barra, botón y pulgar son cuatro añadidos encima de la historia, y Hans triunfó sin ninguno. Si 010-013 se quedan por debajo de 1.300, quitar primero el pulgar y luego el botón.

- Revisión del 30-12, 09:38 (104 suscriptores, ninguno nuevo): Turco 1.054 visitas a las 17 h y media (13 me gusta), Luna 942 a los dos días (9), Hans 5.393. Inglés: Londres 1.007 visitas y 17 me gusta en 8 h (1,7 %), con 2 suscriptores; el Titanic, 284 y 3 en 34 h. TikTok: Hans 898 y 52 me gusta; los demás, 718-781.
- 011 (1-1): entre el segundo 3,6 y el 5,5 hay dos acciones seguidas (sale tras el atril y arrasa el mitin). Al cortar una palabra de la voz, transcribir desde varios puntos: los tiempos del transcriptor van 0,1-0,2 s adelantados y se quedó media palabra.

- STUDIO, 30-12, 14:40 (capturas del usuario). Se quedaron a mirar: Londres 54,4 %, Turco 44,2 % (Hans 67,2; oso 50,8; baile 47,7). Media vista: Londres 22 s de 36 (61 %); Turco 22 de 27 (81 %). Me gusta por vista interesada, iguales: 17/579 (2,9 %) y 13/427 (3,0 %). Compartidos, 0 en los dos.
- Lectura: el inglés gana en el ARRANQUE (cara gritando y juego explicado en 3 s) y pierde por el CAMINO (36 s, cinco mensajes con el mismo esquema). El Turco, al revés: quien entra se queda, pero entra poca gente. Los dos se pararon a las 2-5 h. La pierna (009) es la primera en español con cara gritando: pedir la misma captura el 31-12 por la tarde y comparar con el 44,2 %.

## Ritmo y espacio
- Un short al día desde el 23-12-2026 (petición del usuario). Resumen semanal los domingos.
- Cada short ocupa unos 17 MB en el repo. Antes de llegar a 1 GB (unos dos meses), proponer otra forma de guardar los MP4.
- Límite del plan gratis de Metricool: 20 publicaciones por mes natural, y cada red cuenta aparte.
- El usuario no quiere Buffer ni otro gestor. Plan: YouTube directo con su API oficial (pública sin auditoría desde el 2-11-2026) y las 20 de Metricool solo para TikTok. Antes del 7-1-2027, darle la guía de Google Cloud paso a paso y resolver cómo guardar el acceso sin exponerlo.
- TikTok no admite subidas públicas con una herramienta propia sin auditar.
- 006 (mejora aplicada): la segunda frase es ya una acción (la pregunta al caballo) y la fecha va solo en el rótulo. Primera vez con la voz de Google: cambian voz y arranque a la vez, así que su retención no dirá por sí sola cuál de los dos influye.

## Nichos nuevos (27-12-2026)
- **Historia en píxeles**: ya existe. "An Arrow Went 6 Inches Into This Prince's Face" (The Phone Filmaker, YouTube zvGHC2V55lc) cuenta la misma historia, en inglés, con barra de vida y corte de tejido: 8.800 visitas en un día. Contada en otros estilos, la mayoría de shorts de Enrique V se queda entre 1.200 y 2.700. En español y en píxeles no ha salido ninguno en la búsqueda. Para el canal: historias menos contadas (mejor de Latinoamérica), no las que ya salen en inglés.
- **"Un número desconocido te escribe las reglas"** (TikTok @unknownnumber.pov): 28 vídeos, 14.100 seguidores, 309.100 me gusta; el vídeo mirado, 1,8 M de visitas en 4 días, 94 s. En YouTube en español, casi todo entre 1.000 y 16.000, con dos de hace un año o más en 35.000-40.000.

- Revisión del 31-12: 104 suscriptores (igual). Pierna (009), 1.018 visitas y 12 me gusta en 14 h y media; Turco, 1.053 y 17; Luna, 956 y 9; Hans, 5.404 y 42 (+7 suscriptores él solo). Inglés: Londres, 1.222 y 22; Titanic, 301 y 3 (78 % visto); maratón, 181 y 1 en 7 horas y media. TikTok, la pierna: 722 visitas y 8 me gusta en 24 horas (página pública).
- Medido en 12 curvas en español: en 8, la mayor caída (20-35 puntos en 2 segundos) empieza entre los segundos 4 y 6. En Hans, pasteles y 38 minutos está en el segundo 1, y las tres acaban con el 68-76 % de la gente; de las otras nueve, solo los emús pasan del 52 %. Son pocos vídeos y de duraciones distintas: es una pista, no una prueba. En Titanic (inglés) la mayor está en el segundo 0 (31 puntos).
- Mejora del 012: el segundo golpe (gallo, luz y el calendario en el 15) llega en el 3,9 y la explicación pasa al 5,5; pausas de la voz recortadas (de 32,2 a 31,1 s). Comprobar en su curva si entre el 4 y el 6 pierde menos de 20 puntos.
- 012: guion reordenado para abrir con el grito. Comprobar el entierro de Santa Teresa costó tres fuentes: contrastar esos detalles al escribir el guion, no al montar.
- 31-12, 15:00: 105 suscriptores (+1). El Turco sube a 1.319 (+266 desde las 8:39), la pierna se para en 1.022 y Hans en 5.404. TikTok, Patagonia: 724 visitas y 10 me gusta en 5 horas. Inglés, el maratón está parado en 181 visitas a las 14 horas (sin cambios desde las 8:39); Londres llevaba 1.031 a esa edad. La hora no lo explica: salió a la 1:15 de Madrid y Londres a las 0:39. Quedan el tema, el arranque o la suerte del primer reparto; falta su curva.
- Segundo empujón: Luna (de 734 a 956) y el Turco (de 1.054 a 1.332) se pararon el primer día y volvieron a subir hacia el segundo. No juzgar un short antes de 48 horas. La pierna, con 1.022 visitas y 12 me gusta a las 21 horas y media, va igual que el Turco el primer día (1.044-1.054 y 13).
- STUDIO, 31-12, 15:39 (capturas del usuario). Se quedaron a mirar: pierna **31,0 %** (la peor de todas) y maratón en inglés 36,8 %. Comparar: Hans 67,2; Londres 54,4; oso 50,8; baile 47,7; Turco 44,2. Media vista: pierna 22 s de 31, maratón 20 de 31: quien entra se queda; el problema es que casi nadie entra.
- Causa probable, y error mío: la pierna fue la primera con el arranque «grito sin contexto + mancha de café en el 1,5». Nadie entiende «¡Oiga, que es mía!» y a continuación se tapa la pantalla. Hans, Londres, oso y baile cuentan la premisa entera en la primera frase, con un plano legible. El Turco también, pero con un plano recargado. 010 sale hoy con el arranque malo: sirve de comparación.
- Cambio desde el 011 (y 012 rehecho): bomba en la primera frase, grito en el 4, mancha en el 9 y ojos con blanco y pupila en todos los muñecos (`cara` de `lib/m3d.tsx`; antes, bolas negras). Son dos cambios a la vez: si mejora, no se sabrá cuál pesa más. Comprobar «Se quedaron a mirar» de 010 (viejo) frente a 011 y 012 (nuevos). Meta: pasar del 50 %.
- El maratón copió el arranque de Londres y bajó de 54 a 37 %: mismo guion de gancho, peor premisa («nunca llegas a la meta» no asusta; «te quemas con Londres», sí). En el próximo en inglés, la amenaza tiene que ser de vida o muerte y conocida por todos.
- Segundo empujón, contado en el historial: de 8 shorts en español con 2 días o más, 7 ganaron más de 200 visitas después de la primera mañana (Hans, 4.352). En este canal es lo normal, no la excepción.
- Reglas para el montaje desde el 31-12 (el usuario pide seguir mejorando y no le importa que tarde más): (1) en los 4 primeros segundos, algo nuevo cada 1,3 s; ningún hueco con el muñeco quieto. (2) Nada de letreros a la altura de los subtítulos (centro en y=1428). (3) La barra de locura no puede llegar al 100 % a mitad de vídeo y quedarse ahí: si pasa, que caiga con el giro y vuelva a subir hasta el final. (4) La última frase del cuerpo tiene que ser otra sorpresa, no una moraleja.
- Revisión del 2-1, 8:26: 106 suscriptores (+1). Cacareco (011, primero con la bomba en la primera frase), 1.054 visitas y 13 me gusta en 16 horas y media; Patagonia (010, arranque viejo), 1.127 y 9 en 40 horas; el Turco, 1.969 y 19. TikTok: Cacareco 884, las demás entre 722 y 904. Inglés: Vesubio, 205 visitas y 1 me gusta en 8 horas. El 011 empieza bien, pero un vídeo no prueba nada: falta su «Se quedaron a mirar».
- Mejora: 013 y 014 salieron de 39 y 40 segundos porque el guion se alargó antes de grabar. Desde el guion del 9-1, máximo 32 segundos (unas 75-80 palabras con Elio). Comprobar si 013 y 014 bajan en porcentaje visto frente al 011 (30 s).
