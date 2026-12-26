# 🔥 Documento de Diseño de Videojuego (GDD)

> **Documento de diseño original.** El juego se apartó de él en algunos puntos, a pedido del autor o por jugabilidad: están en [DECISIONES.md](DECISIONES.md), que prevalece.

## Vacas Locas Ábrego 3D — Fiesta de Fuego Online

---

## 1. Visión General del Proyecto

* **Título:** Vacas Locas Ábrego 3D — Fiesta de Fuego Online
* **Género:** Acción multijugador asimétrica en tercera persona / Arcade festivo 3D
* **Temática:** Tradición popular colombiana de las *vacas locas* y fiestas patronales nocturnas del municipio de **Ábrego, Norte de Santander** ("El Bello Valle").
* **Plataformas objetivo:** Navegadores web en **teléfonos móviles** (vertical y horizontal con controles táctiles) y **computadores de escritorio** (teclado y mouse).
* **Capacidad de jugadores:** Modo Solitario con bots y Modo Online de hasta **4 vs 4** (máximo 8 participantes por partida).
* **Duración de partida:** 2 minutos (`02:00`) de acción continua.

---

## 2. Dirección Artística y Estética 3D

El videojuego adopta un estilo **3D estilizado, colorido y cálido**, inspirado en juegos de aventura modernos con proporciones *chibi*:

* **Personajes expresivos:** Modelos 3D con cabezas estilizadas, facciones amigables, accesorios detallados (sombreros, mochilas, ponchos) y animaciones fluidas de carrera, giro y acciones especiales.
* **Iluminación y atmósfera:** Escenarios ambientados al atardecer de fiesta, con imagen realista (ver `DECISIONES.md`), con faroles de luz cálida, guirnaldas luminosas, luciérnagas ambientales y un horizonte rodeado por las montañas andinas del valle de Ábrego.
* **Efectos pirotécnicos en tiempo real:** Sistemas de partículas 3D para chispas doradas, estelas de fuego, nubes de humo y destellos al lanzar pólvora o activar embestidas.
* **Interfaz temática (HUD):** Paneles translúcidos con bordes dorados/madera cálida, tipografía festiva y un **minimapa circular con brújula (`N`)** estilo aventura RPG.

---

## 3. Personajes Modelados en 3D

### 🔥 1. La Vaca Loca (Diseño Tradicional)
Personaje jugable principal del equipo perseguidor, modelado con detalle artesanal:
* **Portador:** Personaje *chibi* sin camisa, vestido con **poncho blanco colombiano de rayas tricolores y flecos**, pantaloneta cargo café con cinturón y hebilla plateada, botas oscuras y sombrero campesino.
* **Armazón y cuerpo de la vaca:** Estructura de madera cargada en alto con ambas manos, cubierta por una manta blanca con manchas negras de vaca, bordes rojo/amarillo y gualdrapa floral turquesa en el lomo.
* **Cabeza y pirotecnia:** Cabeza esculpida con flores pintadas a mano en la frente, ojos expresivos, orejas y hocico rosado. Sus **dos cachos curvos** llevan cintas tricolores que ondean al correr y **mechas pirotécnicas encendidas** que expulsan chorros de chispas 3D desde ambas puntas.

### 🎉 2. El Espectador
Personaje jugable del equipo recolector:
* **Diseño:** Estilo explorador/fiestero con sombrero tradicional, mochila con saco enrollado y ropa de aventura.
* **Efectos visuales:** Despliega una **ruana roja** al activar la maniobra de *Toreo*. Quien lidere el marcador de espectadores porta una **corona dorada (👑)** visible sobre su cabeza.

### 🐕 3. El Perrito Valiente (NPC Emblemático)
* Inspirado en las corridas reales de Ábrego: un perrito 3D estilizado con collar rojo que corre y ladra persiguiendo a las vacas locas en medio de las chispas durante toda la partida.

---

## 4. Modos de Juego y Roles

### 🎮 Modalidades disponibles
1. **Modo Solitario (Con Bots):**
   * Permite jugar de inmediato sin conexión online.
   * Configuración libre de participantes desde **1 hasta 4 Vacas Locas** y **1 hasta 4 Espectadores** (por defecto inicia equilibrado en **3 vs 3**).
   * Los bots de ambos bandos tienen comportamiento táctico: las vacas persiguen, disparan y embisten; los espectadores recogen premios y esquivan proyectiles.
2. **Modo Online Multijugador (4 vs 4):**
   * **Creación de salas:** Genera un código único de 6 caracteres (ej. `ABR420`) y permite elegir el mapa.
   * **Explorador y unión rápida:** Lista de salas abiertas en vivo y entrada directa mediante código.
   * **Selección de bandos con cupo estricto:** Límite máximo de **4 Vacas Locas** y **4 Espectadores** por sala.
   * **Relleno automático opcional:** El anfitrión puede activar la casilla para completar los cupos vacíos con bots y mantener la intensidad 4 vs 4.

### ⚔️ Mecánicas por Rol

| Característica | 🔥 Modo Vaca Loca | 🎉 Modo Espectador |
| :--- | :--- | :--- |
| **Objetivo principal** | Quemar espectadores para restarles puntos, robar ventaja y chamuscar premios del parque. | Recoger objetivos festivos del parque, encadenar combos y sobrevivir sin quemarse. |
| **Habilidad Primaria** | **🧨 Lanzar Cucaracheros:** Dispara proyectiles pirotécnicos erráticos que rebotan por el escenario y queman al contacto. | **💃 Toreo / Esquive:** Maniobra ágil con ruana que otorga invulnerabilidad breve; esquivar muy cerca de un cucarachero da bono *"¡OLÉ! +10"*. |
| **Habilidad Secundaria** | **🔥 Embestida:** Explosión de velocidad con mayor lluvia de chispas para alcanzar espectadores o chamuscar premios al paso. | **💨 Impulso:** Ráfaga de velocidad para escapar de una persecución o ganar un premio disputado. |

---

## 5. Sistema de Puntuación y Balance Competitivo

El sistema está calibrado para generar partidas reñidas con posibilidad de remontada hasta el último segundo:

### 🎁 Objetivos del Parque (Espectadores)
Se mantienen **8 objetivos activos** de forma simultánea en el escenario:
* 🏮 **Farol:** `10 pts`
* 🍩 **Buñuelo:** `14 pts` + impulso de velocidad (`2.1 s`)
* 👒 **Sombrero:** `18 pts`
* ⭐ **Estrella de Feria:** `28 pts` + impulso de velocidad (`1.2 s`)
* **Sistema de Combo:** Recolectar premios de forma seguida multiplica el puntaje hasta **`x3`**. Si el espectador es quemado, pierde su combo activo.

### 🔥 Quemas, Robo Dinámico y Control del Mapa (Vacas Locas)
* **Robo dinámico de puntos:** Al quemar a un espectador, este pierde `25 pts + 22%` de los puntos que lleve acumulados (con un tope de `85 pts` por quemada).
* **Recompensa para la Vaca Loca:** Obtiene `+45 pts` base + `50%` de los puntos robados al espectador.
* **Bono de precisión:** `+15 pts` adicionales cuando la quemadura se logra mediante un impacto directo de *cucarachero*.
* **Racha de Fuego (`🔥x2`, `🔥x3`):** Encadenar quemaduras consecutivas multiplica los puntos ganados por la Vaca Loca.
* **Chamuscar objetivos:** Impactar un premio con un cucarachero o pasar sobre él durante una *Embestida* lo destruye, sumando puntos a la Vaca Loca y evitando que los espectadores lo recojan.
* **Caza al Líder (👑):** El espectador con más puntos se destaca visualmente con una corona dorada para convertirlo en objetivo prioritario.
* **Balance de equipos desiguales:** Si una partida tiene más integrantes en un bando que en el otro (por ejemplo, `1 vs 4`), el juego aplica automáticamente un multiplicador compensatorio y muestra una **barra de dominio en vivo** bajo el reloj.

---

## 6. Mapas Tradicionales en 3D

### ⛪ Mapa 1: Parque Principal de Ábrego (Guillermo Quintero Calderón)
Reconstruido en 3D conservando el trazado urbano, referencias de Street View y la distribución satelital real del parque:

* **Interior del Parque:**
  * Piso de **adoquín terracota con cuadrícula de franjas grises** y gradas perimetrales.
  * **Fuente Circular Azul** animada en el centro geográfico de la plaza.
  * **Monumento de Columna Blanca** en la zona norte del parque.
  * **Caseta de madera** hacia el costado de la Cra. 6 y **quiosco de techo azul** en la esquina suroeste.
  * Letrero emblemático **❤️ YO AMO ÁBREGO**, bancas metálicas y **faroles negros con base terracota**.
  * **Árboles frondosos** con troncos blanqueados y franja roja en materas cuadradas y redondas (incluyendo la pequeña **capillita blanca** colgada en el tronco del árbol gigante sobre el costado este), acompañados de palmas abanico.
  * **Vida cotidiana:** Carritos ambulantes con sombrillas coloridas (empanadas, gorras y frutas), filas de motocicletas parqueadas sobre la Cra. 6 y una buseta de Coopmotilón estacionada.

* **Edificaciones Perimetrales (Distribución Satelital):**
  * **Costado Norte (arriba, izquierda a derecha):** **Parroquia Santa Bárbara** (fachada colonial blanca con frontón ondulado, 3 puertas en arco, su única torre campanario octogonal blanca a la derecha, Casa Cural de dos pisos con balcones de hierro y la Cruz Negra del Atrio), **Estación de Policía** (con franja verde y baliza azul/roja animada), **Dónde Pedro**, **Romeo y Cereza** y **Unidrogas**.
  * **Costado Oeste (izquierda, arriba a abajo):** **Droguería Ábrego**, **Papelería • Delipan** y **Coopmotilón**.
  * **Costado Este / Cra. 6 (derecha, arriba a abajo):** **Droguería Farmanorte**, **Tienda Ara** y **SuperGIROS**.
  * **Costado Sur (abajo, izquierda a derecha):** **Alcaldía** (edificio moderno blanco y café con triángulo invertido decorativo y bandera de Colombia ondeando), **Tarima de la Papayera en vivo** y **Cootransunidos**.

### 🏮 Mapa 2: Calle Real — Noche de Feria
* Escenario alternativo más estrecho, lineal y frenético pensado para carreras directas a alta velocidad.
* Ambientado en una avenida nocturna con casas coloridas tradicionales, postes de luz con cableado, puestos de feria callejera y las montañas del valle en el fondo.

---

## 7. Controles, Cámara 3D y Experiencia Móvil

El videojuego está diseñado con enfoque **Mobile-First** sin sacrificar comodidad en computador:

### 📱 Controles en Celular y Tablet
* **Joystick Virtual Izquierdo:** Zona táctil amplia y ergonómica para el pulgar con guías direccionales y soporte *multi-touch* simultáneo.
* **Botones de Acción Derechos (estilo MOBA):** Botón primario grande (Cucarachero / Toreo) y botón secundario (Embestida / Impulso), ambos con **contador visual de enfriamiento (*cooldown*)** y respuesta háptica (vibración).
* **Giro de Cámara 3D Táctil:** Deslizar el dedo sobre la pantalla permite rotar libremente la cámara 3D alrededor del personaje.
* **Asistencia de Puntería:** Ayuda sutil al lanzar cucaracheros desde dispositivos táctiles.
* **Adaptación de pantalla:** Uso de `100dvh`, respeto a áreas seguras (`env(safe-area-inset-*)`) y botón **🎮** para activar o desactivar el pad táctil manualmente en cualquier dispositivo.

### 🖥️ Controles en Computador
* **`W A S D`:** Movimiento en 3D relativo a la orientación actual de la cámara.
* **Arrastrar Mouse o teclas `Q` / `E`:** Rotar la cámara 3D alrededor del jugador.
* **`Espacio` o Clic:** Habilidad primaria (Lanzar Cucarachero / Toreo).
* **`Shift` o `F`:** Habilidad secundaria (Embestida / Impulso).

### 🎥 Sistema de Cámara
* Botón rápido **🎥** en el HUD para alternar entre **3 ángulos/distancias de cámara 3D** (cercana de acción, estándar en tercera persona y panorámica amplia).

---

## 8. Diseño Sonoro Procedural

Todo el audio se sintetiza en vivo en el navegador mediante **Tone.js**, sin depender de archivos MP3 externos:
* **Banda Sonora Papayera:** Melodía alegre de porro/fandango generada en bucle con sección de vientos sintetizados, bombo de membrana y caja/platillos de percusión.
* **Efectos de Juego (SFX):** Silbido y chisporroteo de cucaracheros, impacto de quemadura, acordes festivos al recoger premios/bonos y sonido de impulso/embestida.
* **Control rápido:** Botón **🔊** en la barra superior para silenciar o activar el sonido al instante.

---

## 9. Arquitectura y Especificaciones Técnicas

* **Formato:** Aplicación web de archivo único autocontenido (`vacas_locas_abrego.html`).
* **Motor Gráfico 3D:** Three.js (`r128`) sobre WebGL 2 con materiales físicos propios, sombras en tiempo real y geometrías procedurales.
* **Interfaz de Usuario:** HTML5, CSS3 personalizado y Tailwind CSS.
* **Motor de Audio:** Tone.js (`14.8.49`).
* **Física y Colisiones:** Sistema de coordenadas lógicas 2D (`2000 × 1600`) mapeado a escala 3D (`0.05` metros por unidad) con detección de colisiones circulares y rectangulares para edificios, árboles, fuente, mobiliario urbano y rebotes de proyectiles.
* **Proyección 3D a 2D:** Capa superpuesta para mostrar textos flotantes de puntaje (`+45`, `¡OLÉ! +10`, `-32`) y feed de eventos sobre el mundo tridimensional.
* **Notificaciones limpias:** Sistema propio de mensajes *Toast* integrado sin cuadros de diálogo invasivos del navegador.
