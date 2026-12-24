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

## Ritmo y espacio
- Un short al día desde el 23-12-2026 (petición del usuario). Resumen semanal los domingos.
- Cada short ocupa unos 17 MB en el repo. Antes de llegar a 1 GB (unos dos meses), proponer otra forma de guardar los MP4.
- Límite del plan gratis de Metricool: 20 publicaciones por mes natural, y cada red cuenta aparte.
- El usuario no quiere Buffer ni otro gestor. Plan: YouTube directo con su API oficial (pública sin auditoría desde el 2-11-2026) y las 20 de Metricool solo para TikTok. Antes del 7-1-2027, darle la guía de Google Cloud paso a paso y resolver cómo guardar el acceso sin exponerlo.
- TikTok no admite subidas públicas con una herramienta propia sin auditar.
