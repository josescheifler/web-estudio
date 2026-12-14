---
name: video-studio
description: Hace reels animados y educativos para el Instagram del Estudio Scheifler (@estudioscheifler) con voz en off, subtítulos sincronizados palabra por palabra, ilustraciones animadas y la foto de José como narrador, con la estética de la web del estudio. Usala con /video-studio o cuando José pida un reel, un video animado o contenido en video para el estudio.
---

# video-studio: reels animados del Estudio Scheifler

Reel vertical de 30 a 45 s: una idea de comercio exterior o gestión municipal explicada con una animación que se mueve al ritmo de una voz en off, subtítulos que se encienden palabra por palabra y un personaje animado parecido a José en un círculo como narrador. El primero que salió bien fue el de Incoterms (FCA, FOB, CIF): `template/src/IncotermsV2.tsx` es la referencia; cada reel nuevo arranca de una copia de ese archivo.

## Límites (los mismos del Instagram del estudio)

- Cuenta: SOLO @estudioscheifler (Windsor, conector `instagram`, cuenta `17841464773976202`). Nunca otra cuenta, nunca Facebook, nunca Metricool.
- **No publicar sin un "sí" explícito de José para ese reel.** Primero se le manda el MP4.
- Cero contenido político o partidario. Lo municipal, solo como método técnico (costos, tasas, indicadores).
- No inventar cifras, alícuotas, fechas ni normas. Todo dato que cambia sale de una fuente oficial abierta en esta sesión (Boletín Oficial, ARCA/Aduana, BCRA, SENASA, INDEC, Cancillería) y se nombra. Preferir temas que no dependan de datos que cambian (Incoterms, documentos, métodos de costeo).
- Español rioplatense (vos), tono sobrio, sin superlativos ni promesas. Nunca nombrar clientes. Apellido: Scheifler.
- Cada frase se entiende sola, sin juegos de palabras que se puedan leer al revés.

## Estética (la de la web)

- Paleta: azul marino `#010144`, casi negro `#00001f`, dorado `#be9f53`, dorado claro `#d9c48f`, blanco cálido `#f7f4ee`. Nada de amarillos chillones.
- Títulos en Fraunces 300, grandes, con la palabra clave en itálica dorada. Textos en Inter. Eyebrow: mayúsculas chicas muy espaciadas en dorado, con una línea corta adelante.
- Fondo: degradado azul marino, globo de meridianos girando muy sutil, grano. Pie "ESTUDIO SCHEIFLER".
- Ilustraciones animadas en estilo plano, con contorno oscuro y la paleta de la marca (camión con ruedas que giran y humo, barco que flota y zarpa, grúa, depósito, ciudad de destino): están en `IncotermsV2.tsx` como componentes SVG reutilizables.
- Cámara virtual: zoom y paneo sobre el esquema hacia lo que la voz nombra. Barridos de luz dorada entre escenas. Las cosas entran **en la palabra que las nombra**.
- Zonas seguras 1080×1920: nada importante arriba de y=220 ni abajo de y=1500, ni a la derecha de x=960.
- Narrador: **personaje animado parecido a José** (`template/src/Personaje.tsx`, lo usa `Avatar.tsx`): pelo negro enrulado, cara ancha, anteojos rectangulares de marco gris oscuro, cejas gruesas, barba corta y bigote, saco azul marino con filo dorado. Mueve la boca con el volumen de la voz (`mouth.ts`), parpadea y balancea la cabeza. Va en un círculo con anillo dorado que late con la voz, abajo a la derecha. José pidió el 14/12/2026 el personaje **en lugar de su foto**: no volver a usar `jose.jpg`. Si cambia algo de su aspecto, ajustar los colores y formas en `Personaje.tsx`.

## Paso a paso

1. **Tema y guion.** Un solo concepto. Guion de 90 a 120 palabras (≈ 35–45 s), en escenas cortas: gancho (pregunta o contraste, ≤ 10 palabras) → explicación en 3 a 5 escenas → la enseñanza → cierre "¿…? Consultanos desde el link de la bio." Guardarlo como `lines.json`: `[{"id":"hook","text":"…"}, …]`. El texto de cada escena es exactamente lo que dice la voz y lo que muestran los subtítulos.
2. **Proyecto.** Copiar `template/` a una carpeta de trabajo y `npm install` (con versiones exactas). Las fuentes ya están en `public/`: Google Fonts está bloqueado desde la nube, por eso se cargan locales (`src/fonts.ts`).
3. **Voz argentina masculina (Speko + Azure).** `audio.synthesize` con
   `{"text": <todo el guion unido>, "intent": {"language": "es-AR"}, "voice": "es-AR-TomasNeural", "constraints": {"allowedProviders": {"tts": ["azure"]}}}`.
   Es la voz "Tomás" de Microsoft, rioplatense, y entra en el crédito gratis de Speko (probada el 14/12/2026). La respuesta es grande y se guarda en un archivo de resultados: decodificar `audio_base64` a `voz.wav` con Python. **No usar Cartesia "Dario"** (acento neutro) ni las voces argentinas de ElevenLabs por Speko (piden una carga de 5 dólares). Si Azure falla, no cambiar a una voz no argentina: avisarle a José y no hacer el reel.
4. **Tiempos de cada palabra.** `audio.transcribe` con el `synthesis_id`, `language: "es-AR"`, `word_timestamps: true`. Guardar el array `words` como `words.json`. Ojo: el transcriptor "corrige" a tú ("vendes", "pagas") o cambia palabras ("mercancía"); se usan sus TIEMPOS, no su texto. Después: `python3 scripts/build_timing.py lines.json words.json voz.wav <proyecto>/src`, que arma `timing.ts` (escenas y palabras con su tiempo) y `mouth.ts` (volumen por cuadro, para el anillo del narrador).
5. **Audio.** `ffmpeg -i voz.wav -af "highpass=f=70,loudnorm=I=-14:TP=-1.5:LRA=11,adelay=300|300" -ar 48000 -c:a libmp3lame -b:a 192k public/voz.mp3`. La voz arranca 0,3 s después del inicio (`VO_OFFSET` en el código, `offsetFrames={9}` en el avatar). Música de fondo: `public/musica.mp3` ya está en la plantilla ("Una Tierra Diferente", Los Musiqueros Entrerrianos, primeros 75 s normalizados a −20 LUFS; la eligió José). El código la pone sola: sube a 0,45 antes y después de la voz, baja a 0,18 mientras habla Tomás y entra y sale con fundido (`MUSIC_UP`, `MUSIC_DUCK`, `musicVolume`). No cambiar de tema ni de volumen sin que José lo pida. Al mandarle el reel, recordarle que es música con derechos y que Instagram puede silenciarla o limitar el alcance.
6. **Escenas.** Copiar `IncotermsV2.tsx`, cambiar textos, ilustraciones y keyframes de cámara (`CAM`). Todo se ancla con `T.<escena>.t0/t1` y `wordTime("<escena>", "<palabra>")`: nunca tiempos fijos a mano. Subtítulos: hasta 5 palabras por bloque, ancho 545 px para no tocar el círculo del narrador.
7. **Revisar antes de renderizar.** Stills de 6 a 8 cuadros clave en una hoja de contacto:
   `npx remotion still src/index.ts Reel out/s.png --frame=N --scale=0.5 --timeout=120000 --browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`
   Mirar: nada se pisa, nada cortado en los bordes cuando hace zoom, contraste, el narrador no tapa nada, la ortografía y el apellido.
8. **Render.** `npx remotion render src/index.ts Reel out/raw.mp4 --codec=h264 --crf=18 --audio-codec=aac --audio-bitrate=192k --concurrency=2 --timeout=120000 --browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` y después `ffmpeg -i out/raw.mp4 -c copy -movflags +faststart "out/Reel <tema>.mp4"`. Con concurrencia más alta, la carga de fuentes se cuelga.
9. **Entregar.** Mandarle el MP4 a José con una línea de contexto y el texto propuesto para el posteo (gancho + 2 o 3 líneas + "Consultanos desde el link de la bio" + firma "Dr. José Antonio Scheifler · Licenciado en Comercio Internacional · Mat. N° 16007 CPCEER · Los Charrúas, Entre Ríos" + 3 a 5 hashtags).
10. **Publicar, solo con su "sí".** Windsor `execute_action`, acción `create_video_post` (Instagram lo publica como reel), con `video_url` público, `caption` y `share_to_feed: true`. El MP4 vive en el espacio de trabajo y Instagram necesita un link público: acordar con José dónde subirlo (por ejemplo, el repositorio público de la web) antes de publicar, y anotarlo en el calendario de Instagram del estudio si corresponde.

## Banco de temas (aprobado por José el 14/12/2026, solo comercio exterior)

Uno por corrida, en este orden. Antes de elegir, mirar `reels/hechos.txt` en la rama `reels` del repositorio y tomar el primero que no figure. Al terminar, agregar el tema a esa lista. Si se terminan, no inventar temas: avisarle a José y proponer una tanda nueva.

1. EXW vs FCA: dónde termina tu responsabilidad
2. DAP vs DDP: quién paga los impuestos en destino
3. Factura proforma vs factura comercial
4. Conocimiento de embarque: por qué es título de la mercadería
5. Certificado de origen: para qué sirve
6. Posición arancelaria: por qué los primeros 6 dígitos son iguales en todo el mundo
7. Valor FOB vs valor CIF: sobre qué se calculan los tributos (solo el método, sin alícuotas)
8. Carta de crédito en 4 pasos
9. Pago anticipado, cobranza o carta de crédito: quién corre el riesgo
10. Contenedor completo o consolidado (FCL vs LCL)
11. Cómo armar un precio de exportación de abajo hacia arriba
12. Qué hace el despachante de aduana y qué no

## Entrega en el repositorio público

Repositorio `josescheifler/web-estudio`, rama `reels` (no tocar `main` ni `master`, que son la web). Por cada reel: `reels/AAAA-MM-DD-<tema-corto>/` con el MP4, `caption.txt` (texto propuesto del posteo) y `guion.json`. El link público para Instagram es `https://raw.githubusercontent.com/josescheifler/web-estudio/reels/reels/<carpeta>/<archivo>.mp4`. Publicar en Instagram sigue necesitando el "sí" de José para ese reel.

## Lo que no funciona desde la nube (no perder tiempo)

- Google Fonts, Hugging Face, las descargas de Canva y de ElevenLabs, y las voces online de Microsoft (edge-tts): bloqueados. Sí funcionan npm, pip y los conectores que devuelven el contenido adentro de la respuesta (Speko).
- No hay conector que anime la boca de una foto de forma realista (tipo HeyGen o D-ID). Si José lo pide, decírselo y ofrecer la foto con el anillo que late, o que grabe un video propio.
