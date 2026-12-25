# Vacas Locas Ábrego 3D — Fiesta de Fuego Online

**Jugar: https://pascalia.lat/vacas-locas/**

Juego web de acción asimétrica ambientado en las fiestas de Ábrego, Norte de Santander. Las **vacas locas** persiguen y lanzan cucaracheros; los **espectadores** recogen premios y torean. Partidas de 2 minutos, en solitario con bots o en línea hasta 4 contra 4, en celular y computador.

![Parque Principal](docs/capturas/parque.jpg)

## Jugar en tu equipo

```bash
python3 -m http.server 8123
# abre http://localhost:8123/vacas_locas_abrego.html
```

Three.js y Tone.js van incluidos en `vacas_locas_lib/`, que debe quedar junto al HTML; si falta, se descargan de un CDN. Las fuentes vienen de Google Fonts.

| Acción | Celular | Computador |
|---|---|---|
| Moverse | Palanca izquierda | `W A S D` |
| Girar la cámara | Deslizar el dedo | Arrastrar el mouse, `Q` / `E` |
| Cucarachero / Toreo | Botón grande | `Espacio` o clic |
| Embestida / Impulso | Botón pequeño | `Shift` o `F` |

## Qué hay aquí

| Ruta | Contenido |
|---|---|
| `vacas_locas_abrego.html` | El juego completo en un archivo. **Se genera: no lo edites a mano** |
| `vacas_locas_lib/` | Three.js r128 y Tone.js 14.8.49, con sus licencias, y la música que suena en el juego |
| `src/` | Fuentes. `sim.js` reglas, mapas y bots · `mundo.js` escenarios · `personajes.js` · `audio.js` música y efectos · `red.js` salas en línea · `app.js` cámara, controles e interfaz · `cabeza.html` HTML y estilos |
| `armar.sh` | Une `src/` en el juego |
| `docs/GDD.md` | Documento de diseño original |
| `docs/DECISIONES.md` | Cambios frente al GDD, mapa, balance y pendientes |
| `musica/` | Los tres temas originales en MP3, en mejor calidad, para escucharlos aparte |
| `pruebas/` | Pruebas de mapa, balance, interfaz, red y sonido |

## Cambiar algo

1. Edita en `src/`. Los números del juego están en `BAL` y `PREMIOS`, y los mapas en `MAPAS` (`src/sim.js`). La música está en `Papayera.temas` (`src/audio.js`).
2. Ejecuta `./armar.sh`.
3. Prueba:

```bash
npm install && npx playwright install chromium
npm run mapa          # que todo el mapa sea alcanzable
npm run balance       # porcentaje de victorias por bando
npm run servir &      # las siguientes necesitan el servidor
node pruebas/ui.cjs movil 360 740 1
node pruebas/net.cjs '?red=local'
node pruebas/net.cjs '?red=local&rtc=0'
node pruebas/ambiente.cjs
node pruebas/marco.cjs 4   # marco aislado y procesador lento
node pruebas/perdida.cjs   # el celular cierra los gráficos
node pruebas/sonido.cjs    # permiso de sonido de Android
```

## En línea

El anfitrión simula la partida. Las salas se anuncian por Supabase Realtime (solo mensajes, sin tablas) y la partida viaja por WebRTC, con relevo por Realtime si la red lo impide. La dirección y la llave pública están en `RED` (`src/red.js`). Con `?red=local` se prueba en dos pestañas sin servidor.

La página busca `/legal.js`, el aviso de cookies de pascalia.lat. Fuera de ese sitio no existe y el juego funciona igual.
