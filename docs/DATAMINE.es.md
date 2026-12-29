<div align="center">

<img src="../assets/datamine-header.svg" alt="Datamine y Contenido Inutilizado" width="100%"/>

**[← Volver al README (ES)](../README.es.md)** • **[🇬🇧 Read in English](./DATAMINE.md)**

</div>

> **Nota legal y de preservación:** Esta exhibición documenta **únicamente metadatos, IDs, nombres de archivo y referencias de base de datos**, verificados sobre una copia legal de *Fear & Hunger 2: Termina*. No se distribuye ninguna textura, audio ni JSON de mapas con copyright. Para inspeccionar tu propia copia localmente:
> ```bash
> python scripts/datamine_scanner.py /ruta/a/tu/base.apk -o mi_datamine.json
> ```

---

## Radiografía de la Base de Datos (Port Android `v1.9.1`)

| Categoría | Entradas con nombre / activas |
| :--- | ---: |
| Actores | 36 |
| Items | 289 |
| Armas | 29 |
| Armaduras | 88 |
| Skills | 735 |
| Mapas | 179 |
| Common Events | 600 |
| Switches nombrados | 4,826 |
| Variables nombradas | 2,639 |

---

## 1. Items y Skills Sin Usar

### Items (`Items.json`)
| ID | Nombre interno | Nota |
| ---: | :--- | :--- |
| `88` | `Empty scroll` | Clásico resto de *Fear & Hunger 1*. |
| `216` | `Coded letter #1 - UNUSED` | Etiquetado explícitamente como sin usar por el autor. |

### Skills (`Skills.json`)
| ID | Nombre interno | Nota |
| ---: | :--- | :--- |
| `196` | `Cutlass` | Referencia sobrante de skill de arma. |
| `269` | `Mad rush_test` | Variante prototipo / test. |
| `778` | `test_attack` | Ataque de prueba de combate. |

---

## 2. Sobras de F&H1 y Armaduras de Test (`Armors.json`)

La base de datos conserva **18 reliquias comentadas (`///`) de *Fear & Hunger 1*** y **2 armaduras de prueba**:

| ID | Nombre interno | Origen |
| ---: | :--- | :--- |
| `14` | `///Plate mail` | Sobra F&H1 |
| `20` | `///Everwatching talisman` | Sobra F&H1 |
| `22` | `///Leg guards` | Sobra F&H1 |
| `23` | `///Chainmail hood` | Sobra F&H1 |
| `24` | `///Plate helmet` | Sobra F&H1 |
| `25` | `///Iron cuirass` | Sobra F&H1 |
| `26` | `///Cavewolf paw` | Sobra F&H1 |
| `31` | `///Iron mask` | Sobra F&H1 |
| `32` | `///Pinecone pig` | Sobra F&H1 (la versión activa pasó al ID `99`) |
| `33` | `///Gaunt plate armor` | Sobra F&H1 |
| `34` | `///Gaunt bascinet` | Sobra F&H1 |
| `35` | `///Cavemother soul` | Sobra F&H1 |
| `36` | `///Crow Mauler soul` | Sobra F&H1 |
| `37` | `///Iron shakespeare soul` | Sobra F&H1 |
| `38` | `///Butterfly soul` | Sobra F&H1 |
| `39` | `///Black witch soul` | Sobra F&H1 |
| `50` | `///Monocle` | Sobra F&H1 |
| `52` | `///Eastern perfume` | Sobra F&H1 |
| `95` | `test_armor` | Entrada de prueba |
| `96` | `test_armor2` | Entrada de prueba |

---

## 3. Mapas de Prueba, Antiguos y Ocultos (`MapInfos.json`)

| Map ID | Nombre interno | Categoría |
| ---: | :--- | :--- |
| `6` | `testmap` | Mapa de prueba |
| `31` | `hexen` | Sala de la mesa del Hexen (usada por `TY_FnHHexenMenu.js`) |
| `43` | `test` | Mapa de prueba |
| `45` | `Church_level2_OLD` | Versión antigua del nivel 2 de la Iglesia |
| `61` | `Lake_test` | Mapa de prueba |
| `63` | `club_test` | Mapa de prueba |
| `97` | `Sewers_backrooms` | Zona alterna/oculta de alcantarillas |
| `112` | `devils_island` | Mapa especial / sin usar |
| `150` | `pocketcat_room` | Sala de evento de Pocketcat |
| `151` | `endings` | Mapa de staging de finales |
| `153` | `pocketcat2_room` | Sala alterna de Pocketcat |
| `154` | `ending1` | Mapa del final 1 |
| `163` | `ending1_free` | Variante alterna del final 1 |
| `178` | `Otherside_test` | Mapa de prueba tardío del Otherside |

---

## 4. Archivos de Desarrollo Olvidados en `assets/www/`

- **Metadato de Adobe colado:** `audio/se/creaky_door1_59001__nawerwohl02__creaky-old-door_01.xmp`
- **Plantillas de RPG Maker MV:** `img/animations/animation_template.png`, `img/sv_actors/template_sv_character.png`
- **Sprites e íconos de test:** `img/characters/$jeeves1_test.png`, `img/pictures/icon_test.png`
- **Copias de respaldo / duplicados:** `img/SumRndmDde/menu/menucopy.png`, `img/battlebacks2/train - Copy.png`, `img/characters/$boxes11 - Copy.png`, `img/characters/$card_dealer - Copy.png`, `img/characters/$mister_dough1 - Copy.png`, `img/enemies/neighbour_armL - Copy.png`, `img/enemies/shirts_copy.png`, `img/pictures/ouijacursor - Copy.png`, `img/system/Window - Copy.png` (`(2)`, `(3)`), `img/tilesets/Inside_A5 - Copy.png`, `img/tilesets/Manor_D - Copy.png`, `img/tilesets/Praha_A1 - Copy.png`
- **Gráficos de Hexen duplicados (`.png` + `.rpgmvp`):** `img/pictures/hexen_executioner.*`, `img/pictures/hexen_golden_gates.*`, `img/pictures/hexen_sense_contestants.*`

---

## 5. Curiosidades y Contenido Cortado Documentado por la Comunidad (*F&H1* y *Termina*)

*Notas históricas recopiladas de investigación comunitaria y speedrunning (sin redistribuir media con copyright):*

- **24 sprites "wounded" inutilizados (*Termina*):** Set descartado para los 8 personajes jugables, pensado para una secuencia extendida tras perder contra un *Decrepit Priest*.
- **Doppelgängers alternativos (*Termina*):** Diseño temprano de Olivia fusionada con una silla de ruedas de carne y sprite de batalla antiguo de Abella doppelgänger.
- **Cambios internos de nombres (*Termina*):** Referencias tempranas llamaban `"Spank Tank"` a *The Platoon*; la hoja clavada en *Moonless* y el arma de *Heartless One* intercambiaron entre *Red Virtue* y *Black Steel*.
- **Lore y diálogos cortados (*Termina*):** Texto comentado en eventos (como *Dragoul of Lyra*), borradores tempranos de *Skin Bibles* y ramas inalcanzables de Karin, Caligura y Marina.
- **Eventos rarísimos del mapa (*Termina*):** Cofre escondido en el bosque pasado el santuario con emboscada de cultistas búho; planta de lavanda cosechable cerca del Túnel 1 sin sprite/texto estándar.
- **Debug Tiles legendarias (*F&H1*):** Tiles invisibles olvidadas en mapas de producción (p. ej. *Meat Pie* infinita, reclutamiento forzado de *Nash'hrah* o *The Girl*, y el glitch que sobrescribe el ID del jugador a estado *Marriage*).

---

## 6. Eventos RNG Ultra Raros y Mecánicas Secretas

- **Encuentro Moonhead 1% (*Termina*):** Salir de la sala de Pocketcat / zona de *Golden Gates* tiene aprox. un **1% (`1/100`)** de probabilidad de spawnear un NPC Moonhead rarísimo.
- **Claro oculto en *Deep Woods* (*Termina*):** Desde la tienda amarilla, pegándote a los muros del suroeste pasado el camino del generador, puedes cruzar a una zona sin marcar.
- **Pasillos cambiantes de *Golden Gates* (*Termina*):** Corredores secretos detrás de las puertas doradas que cambian según *Moonscorching* (p. ej. Daan en Día 3) o el personaje (p. ej. O'saa).
- **Intercambio silencioso de Hambre por Cordura (*Termina*):** Algunas alcobas secretas replican el efecto del tren, restaurando cordura a cambio de hambre al quedarse quieto.
- **Tiles de desarrollo bautizadas (*Termina*):** La comunidad documentó restos de prueba internos conocidos como `"spooki tile"` y `"give me stuff tile"`.
- **Diálogo oculto con túnica de Sacerdote Oscuro (*F&H1*):** Llevar la túnica en secuencias de sueño / Rondon desbloquea árboles de diálogo únicos y objetos de alto nivel (Opium powder, Empty Scrolls).
- **Masacre RNG de *Cavedweller Village* (*F&H1*):** Rolls raros al iniciar una partida pueden hacer que los *Moonless guards* eliminen la aldea por su cuenta.

---

<div align="center">
  <sub>[tile oculta descubierta] → <a href="https://github.com/blackmetalhans?tab=repositories">ver más repos</a> · <a href="https://www.youtube.com/@PunkitosArchive">punkito's archive</a></sub>
</div>
