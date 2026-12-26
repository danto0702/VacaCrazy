# Decisiones y estado

## Parque Principal
Trazado según vista satelital, fotos y Street View que aportó el autor (no se incluyen aquí).

- **Suroeste:** no existe la caseta de techo azul que pedía el GDD. La esquina es curva y abierta.
- **Monumento:** el pórtico blanco con la figura dorada está dentro de la fuente, mirando a la iglesia.
- **Costado sur, de oeste a este:** Alcaldía, D1, casona de corredor con reja, y las casas que siguen.
- **Papayera:** sin tarima. Cinco músicos tocan en el piso, al norte de la plazoleta; esquivan los cucaracheros y se apartan de quien pasa. Es solo visual: no afecta el resultado.
- **Aproximado:** árboles bajo el follaje, letrero YO AMO ÁBREGO y carritos. Los locales sin identificar llevan nombres genéricos.

Mundo lógico de 2000 × 1600 unidades a 0,05 m por unidad; `+x` es el este y `+y` el sur.

## Música
Tres temas originales, sin grabaciones ni melodías de terceros. Se componen y sintetizan en `Papayera` (`src/audio.js`) y el juego usa su grabación en `vacas_locas_lib/*.mp3`; si falta, los sintetiza al momento. Al cambiar un tema hay que volver a grabar su MP3 (`pruebas/banda.cjs` genera el WAV).

Android solo permite el sonido al levantar el dedo: el juego lo pide en cada gesto y nunca espera la respuesta.

| Tema | Dónde suena | Velocidad |
|---|---|---|
| Candela | Partidas; se acelera en los últimos 20 s | 146 golpes por minuto |
| Fandango | Menú | compás de 6/8 |
| Porro | Menú | 106 golpes por minuto |

No usar canciones comerciales de papayera sin permiso. Hacen falta dos: el del autor o su editora por la obra, y el del dueño de la grabación. En Colombia la obra se protege durante la vida del autor y 80 años más (Ley 23 de 1982).

## Sonido en iPhone
- El iPhone solo da permiso de sonido dentro del propio gesto: Tone se carga antes (`Son.prepara`) y `resume()` se llama de inmediato en cada gesto.
- El interruptor lateral de silencio apaga el audio web. Se pide `navigator.audioSession.type="playback"`; en iOS anteriores a 16.4 se reproduce un audio mudo en bucle. El botón de sonido del juego sigue mandando.
- Pruebas: `IOS=1 node pruebas/sonido.cjs` simula la regla del gesto y `node pruebas/iphone_viejo.cjs` el respaldo. Son simulaciones en Chromium, no reemplazan un iPhone real.

## Imagen realista (`src/render.js`)
A pedido del usuario se abandonó el aspecto de caricatura. Los 12 efectos están activos desde el inicio en los dos niveles de gráficos:

| # | Efecto | Cómo está hecho |
|---|---|---|
| 1 | Ruido de superficie | 11 capas (ladrillo, cal, corteza, hierba, tela, metal…) fabricadas en la tarjeta al arrancar; no se descargan texturas |
| 2 | Relieve (normales) | Las mismas capas guardan la inclinación: juntas, grietas, corteza |
| 3 | Rugosidad | Por material y por punto: hierro con óxido, vidrio, tela, piel, piedra, charcos |
| 4 | Oclusión ambiental | Pase de pantalla a media resolución y sombra de contacto pintada en el suelo |
| 5 | Sombras largas | Sol bajo del occidente con penumbra que crece con la distancia |
| 6 | Luz a través | Hojas, telas, banderines y piel |
| 7 | Reflejo planar | La escena se dibuja en espejo para la fuente y los charcos; vidrio y metal reflejan el cielo |
| 8 | Cáusticas | Sobre el fondo de la fuente |
| 9 | Borde Fresnel | Personajes, premios y objetos principales |
| 10 | Niebla y polvo | Bruma por altura, rayos de sol y motas |
| 11 | Resplandor | Fuego, faroles, guirnaldas y letreros |
| 12 | Tonos ACES | Exposición contenida para no quemar blancos; además, foco suave de profundidad |

La fiesta pasó de noche cerrada al atardecer: sin un sol bajo no hay sombras largas ni luz a través de las hojas.

**Límite.** Toda la forma se hace por código, sin modelos escaneados: el resultado es realista en luz y materiales, pero no equivale a una foto.

## Dos niveles de gráficos
Un celular Android real perdió los gráficos en el menú (`webglcontextlost`). Las pantallas táctiles arrancan en «suaves» (`SUAVE`): mismos 12 efectos, con menos triángulos, texturas más pequeñas y menos muestras; sombra y espejo se turnan por cuadro. `NITIDEZ` baja o sube la resolución de la escena según los cuadros por segundo y reintenta subir tras un tropiezo (`pruebas/nitidez.cjs`); el lienzo va aparte y se mantiene fino. En un Xiaomi real la imagen se veía a cuadros porque un solo tirón la dejaba baja, y porque las copas se transparentaban con una malla de puntos; ahora se deshojan por manojos. La preferencia guardada cambió de nombre (`graf3`) para que nadie arranque en «altos» por una elección hecha con el dibujo anterior.

Si el celular cierra los gráficos, el juego se recupera solo o muestra un botón. `pruebas/peso.cjs` mide la carga, `pruebas/tiempos.cjs` la reparte por pase y `pruebas/perdida.cjs` simula la pérdida.

## Balance
Victorias de las vacas entre bots de nivel 0,6. Son muestras de 20 a 40 partidas: varían unos 15 puntos.

| Mapa | 1 vs 1 | 3 vs 3 | 4 vs 4 |
|---|---|---|---|
| Parque | 50 % | 32–45 % | 62 % |
| Calle Real | 55 % | 50 % | 75 % |

La Calle Real en 4 contra 4 favorece a las vacas.

## Pendiente
- [ ] Probar en celulares físicos.
- [ ] Probar una sala entre dos equipos en redes distintas: con el servidor real ya se probó, pero en un solo equipo.
- [ ] Permiso para usar nombres de negocios reales, o cambiarlos.
- [ ] Proyecto de Supabase propio para las salas.
- [ ] Revisión jurídica de los avisos antes de lanzar.

## Pasos entre objetos
Un jugador reportó que el personaje no cabía por huecos que se veían abiertos. Se usaba un solo círculo (`R_JUG`, 24) para todo, más del doble del cuerpo dibujado. Ahora `R_PASO` (11) sirve para rodear objetos y `R_JUG` queda para quemar, torear y no meterse en las fachadas. Se separaron además los objetos que dejaban rendijas.

`node pruebas/pasos.cjs` busca rendijas y `node pruebas/cruza.cjs` camina por cada hueco. Correrlas al mover cualquier objeto del mapa.

Al abrir los pasos las vacas ganaban el 90 % en el parque; se equilibró con `ritmoV` (velocidad de la vaca por mapa): parque 0,91 y calle 1,025. Con 120 partidas de 3 contra 3 ganan 49 % y 55 %.
