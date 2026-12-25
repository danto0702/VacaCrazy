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

## Gráficos suaves
Un celular Android real perdió los gráficos en el menú (`webglcontextlost`). Las pantallas táctiles arrancan ahora en gráficos suaves (`SUAVE` en `src/mundo.js`): menos triángulos y luces, sin sombras calculadas, mundo por losas que entra de a poco y menú a 24 cuadros por segundo. Se cambia en el menú o con `?graficos=altos|suaves`. Si aun así se pierden los gráficos, el juego se recupera o muestra un botón para volver a empezar.

`node pruebas/peso.cjs` mide la carga y `node pruebas/perdida.cjs` simula la pérdida. Referencia en partida: de unos 240 mil triángulos a menos de 105 mil.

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
