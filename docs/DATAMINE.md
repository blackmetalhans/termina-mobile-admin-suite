<div align="center">

<img src="../assets/datamine-header.svg" alt="Datamine & Cut Content" width="100%"/>

**[← Back to README (EN)](../README.md)** • **[🇪🇸 Leer en Español](./DATAMINE.es.md)**

</div>

> **Legal / Preservation Note:** This exhibition documents **metadata, IDs, filenames, and database references only**, extracted from a legally owned copy of *Fear & Hunger 2: Termina*. No copyrighted textures, audio files, or map JSONs are distributed here. To inspect your own copy locally, run:
> ```bash
> python scripts/datamine_scanner.py /path/to/your/base.apk -o my_datamine.json
> ```

---

## Database Snapshot (`v1.9.1` Android Port)

| Category | Named / Active Count |
| :--- | ---: |
| Actors | 36 |
| Items | 289 |
| Weapons | 29 |
| Armors | 88 |
| Skills | 735 |
| Maps | 179 |
| Common Events | 600 |
| Named Switches | 4,826 |
| Named Variables | 2,639 |

---

## 1. Unused Items & Skills

### Items (`Items.json`)
| ID | Internal Name | Note |
| ---: | :--- | :--- |
| `88` | `Empty scroll` | Famous leftover from *Fear & Hunger 1*. |
| `216` | `Coded letter #1 - UNUSED` | Explicitly tagged unused by the developer. |

### Skills (`Skills.json`)
| ID | Internal Name | Note |
| ---: | :--- | :--- |
| `196` | `Cutlass` | Leftover weapon skill reference. |
| `269` | `Mad rush_test` | Prototype / test skill variant. |
| `778` | `test_attack` | Developer combat test attack. |

---

## 2. F&H1 Remnants & Test Armors (`Armors.json`)

The database still contains **18 commented-out (`///`) relics from *Fear & Hunger 1*** plus **2 test armors**:

| ID | Internal Name | Origin |
| ---: | :--- | :--- |
| `14` | `///Plate mail` | F&H1 leftover |
| `20` | `///Everwatching talisman` | F&H1 leftover |
| `22` | `///Leg guards` | F&H1 leftover |
| `23` | `///Chainmail hood` | F&H1 leftover |
| `24` | `///Plate helmet` | F&H1 leftover |
| `25` | `///Iron cuirass` | F&H1 leftover |
| `26` | `///Cavewolf paw` | F&H1 leftover |
| `31` | `///Iron mask` | F&H1 leftover |
| `32` | `///Pinecone pig` | F&H1 leftover (active copy moved to ID `99`) |
| `33` | `///Gaunt plate armor` | F&H1 leftover |
| `34` | `///Gaunt bascinet` | F&H1 leftover |
| `35` | `///Cavemother soul` | F&H1 leftover |
| `36` | `///Crow Mauler soul` | F&H1 leftover |
| `37` | `///Iron shakespeare soul` | F&H1 leftover |
| `38` | `///Butterfly soul` | F&H1 leftover |
| `39` | `///Black witch soul` | F&H1 leftover |
| `50` | `///Monocle` | F&H1 leftover |
| `52` | `///Eastern perfume` | F&H1 leftover |
| `95` | `test_armor` | Dev test entry |
| `96` | `test_armor2` | Dev test entry |

---

## 3. Test, Old & Secret Maps (`MapInfos.json`)

| Map ID | Internal Name | Category |
| ---: | :--- | :--- |
| `6` | `testmap` | Dev test map |
| `31` | `hexen` | Hexen skill table room (used by `TY_FnHHexenMenu.js`) |
| `43` | `test` | Dev test map |
| `45` | `Church_level2_OLD` | Older revision of Church Level 2 |
| `61` | `Lake_test` | Dev test map |
| `63` | `club_test` | Dev test map |
| `97` | `Sewers_backrooms` | Alternate / hidden sewer area |
| `112` | `devils_island` | Special/unused island map name |
| `150` | `pocketcat_room` | Pocketcat event room |
| `151` | `endings` | Endings staging map |
| `153` | `pocketcat2_room` | Alternate Pocketcat room |
| `154` | `ending1` | Ending 1 map |
| `163` | `ending1_free` | Alternate Ending 1 variant |
| `178` | `Otherside_test` | Late test map for the Otherside |

---

## 4. Notable Stray & Dev Filenames in `assets/www/`

- **Adobe sidecar leftover:** `audio/se/creaky_door1_59001__nawerwohl02__creaky-old-door_01.xmp`
- **RPG Maker templates left in production:** `img/animations/animation_template.png`, `img/sv_actors/template_sv_character.png`
- **Test sprites & icons:** `img/characters/$jeeves1_test.png`, `img/pictures/icon_test.png`
- **Backup / duplicate copies:** `img/SumRndmDde/menu/menucopy.png`, `img/battlebacks2/train - Copy.png`, `img/characters/$boxes11 - Copy.png`, `img/characters/$card_dealer - Copy.png`, `img/characters/$mister_dough1 - Copy.png`, `img/enemies/neighbour_armL - Copy.png`, `img/enemies/shirts_copy.png`, `img/pictures/ouijacursor - Copy.png`, `img/system/Window - Copy.png` (`(2)`, `(3)`), `img/tilesets/Inside_A5 - Copy.png`, `img/tilesets/Manor_D - Copy.png`, `img/tilesets/Praha_A1 - Copy.png`
- **Duplicate plain + encrypted Hexen graphics:** `img/pictures/hexen_executioner.png` + `.rpgmvp`, `img/pictures/hexen_golden_gates.png` + `.rpgmvp`, `img/pictures/hexen_sense_contestants.png` + `.rpgmvp`

---

## 5. Community-Documented Cut Content & Curiosities (*F&H1* & *Termina*)

*Historical notes compiled from community research & speedrunning documentation (no game media redistributed):*

- **24 Unused "Wounded" Sprites (*Termina*):** Scrapped sprites across all 8 playable contestants intended for an extended crucifixion/torture sequence after losing to a Decrepit Priest.
- **Alternate Doppelgängers (*Termina*):** Early Olivia doppelgänger fused into a fleshy wheelchair and an early head-swap battle sprite for Abella's doppelgänger.
- **Internal Naming Swaps (*Termina*):** Early internal references labeled *The Platoon* as `"Spank Tank"`, while *Moonless*'s embedded blade and *Heartless One*'s weapon swapped between *Red Virtue* and *Black Steel*.
- **Cut Lore & Dialogue (*Termina*):** Commented-out event text (such as *Dragoul of Lyra*), early Skin Bible drafts, and unreachable dialogue branches for Karin, Caligura, and Marina.
- **Obscure World Events (*Termina*):** Concealed forest chest past the shrine guarded by an owl cultist ambush; harvestable lavender near Tunnel 1 missing matching standard sprite/text.
- **Infamous *F&H1* Debug Tiles:** Invisible floor tiles left in production maps (e.g., infinite Meat Pie, forced recruitment of *Nash'hrah* or *The Girl*, and the *Marriage* player-ID override state glitch).

---

## 6. Ultra-Rare RNG Events & Secret Mechanics

- **1% Moonhead Encounter (*Termina*):** Exiting the Pocketcat room / Golden Gates area has roughly a **1% (`1/100`)** chance to spawn a rare Moonhead NPC.
- **Deep Woods Unmarked Clearing (*Termina*):** Starting from the yellow tent and hugging the southwestern walls past the generator path leads to an unmarked dead-end area.
- **Golden Gates State-Shifting Hallways (*Termina*):** Hidden corridors behind the Golden Gates shift layout and access depending on Moonscorch events (e.g. Daan on Day 3) and character-specific paths (e.g. O'saa).
- **Idle Sanity-for-Hunger Recovery (*Termina*):** Certain hidden alcoves quietly mirror the train's safe-idle behavior, trading hunger for sanity recovery if the player waits inside.
- **Named Developer Test Tiles (*Termina*):** Beyond standard RPG Maker events, community researchers documented leftover dev tiles internally dubbed `"spooki tile"` and `"give me stuff tile"`.
- **Dark Priest Robes Dream Dialogue (*F&H1*):** Wearing Dark Priest robes during dream / Rondon interactions unlocks alternate dialogue trees and high-tier item gifts (Opium powder, Empty Scrolls).
- **Cavedweller Village Massacre RNG (*F&H1*):** Rare fresh-roll world states trigger Moonless guards wiping out the Cavedweller village autonomously.

---

<div align="center">
  <sub>[hidden tile discovered] → <a href="https://github.com/blackmetalhans?tab=repositories">inspect more repos</a> · <a href="https://www.youtube.com/@PunkitosArchive">punkito's archive</a></sub>
</div>
