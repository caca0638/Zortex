# ZORTEX: CYBER SURVIVOR - DYNAMIC CODEBASE MAP

> **AUTO-GENERATED**: Run `node scripts/update_codebase_map.mjs` after code changes.
> **TOKEN OPTIMIZATION RULE**: Never load the entire file into context. Use the exact line ranges below with `view_file` (e.g. `StartLine=10556, EndLine=12042`).

*Last Generated:* `2026-12-04T16:17:41.355Z` | *index.html Lines:* **20.075** | *zortex_fx.js Lines:* **2.437**

---

## 1. `index.html` Subsystems Overview

| Subsystem | Exact Line Range | Span | Purpose & Responsibilities |
| :--- | :--- | :--- | :--- |
| **HTML Shell, CSS Styling & HUD Dock** | `1 - 4.270` | 4270 l | DOM markup, CRT filters, chamfered HUD slots, styles. |
| **Audio Engine & Retro SFX** | `4.271 - 5.346` | 1076 l | Web Audio synthesizer, retro procedural laser & explosion sounds. |
| **Pixi Procedural Textures** | `5.347 - 6.439` | 1093 l | 2x resolution canvas textures for player ships & enemies. |
| **Scene Containers & Layer Hierarchy** | `6.440 - 6.745` | 306 l | 5-layer setup (background, entities, player, emissive, text). |
| **Viewport & Screen Scaling** | `6.746 - 7.107` | 362 l | Responsive canvas sizing and DPR limits. |
| **Gamepad, Input & Rumble Haptics** | `7.108 - 7.653` | 546 l | Gamepad polling, vibration effects, keyboard/mouse hooks. |
| **Hit-Stop & Screen Shake** | `7.654 - 7.884` | 231 l | Zero-jank micro freezes for heavy impacts and evolutions. |
| **Spatial Grid Partitioning** | `7.885 - 8.108` | 224 l | 2D spatial hash grid for high-speed collision lookups. |
| **Settings & Graphics Presets** | `8.109 - 8.240` | 132 l | Graphics tiers, reduceFlashing, audio and bloom toggles. |
| **Profiles & Meta Save System** | `8.241 - 8.813` | 573 l | localStorage & save_data.json persistence, scrap banking. |
| **Achievements & Badges** | `8.814 - 9.178` | 365 l | Unlock criteria, toast alerts, reward tracking. |
| **Tech Tree & Progression Upgrades** | `9.179 - 9.755` | 577 l | Meta upgrade nodes, stat multipliers, scrap costs. |
| **Starfield & Parallax Layers** | `9.756 - 10.007` | 252 l | Multi-layer 2.5D stars and warp hyperspace streaks. |
| **Particle System (Pooled)** | `10.008 - 10.392` | 385 l | Zero-GC smoke, spark, burst, and ring emitter pools. |
| **Damage Floating Text (BitmapFont)** | `10.393 - 10.555` | 163 l | Pooled damage numbers with dark contrast outline. |
| **Player Ship Architecture** | `10.556 - 12.042` | 1487 l | Ship body layer, shield corona, dash mechanics, weapons. |
| **Projectiles & Bullet Pooling** | `12.043 - 12.319` | 277 l | High-speed bullets, penetration, hit detection. |
| **Weapons & Evolution Logic** | `12.320 - 12.949` | 630 l | Weapon slots, cooldown timers, levelup evolutions. |
| **Enemy Hierarchy & AI States** | `12.950 - 14.242` | 1293 l | Enemy types (Scout, Swarm, Phantom, Aegis, Boss) & behaviors. |
| **Wave Spawner & Progression** | `14.243 - 14.495` | 253 l | Wave progression, spawn timer pacing, boss phases. |
| **Pickups, XP Gems & Black Holes** | `14.496 - 14.858` | 363 l | Gems, scrap, magnet physics, gravitational vortex. |
| **Turrets, Area Hazards & Decoys** | `14.859 - 15.858` | 1000 l | Environmental hazards, laser turrets, hack zones. |
| **HUD Rendering & Indicators** | `15.859 - 16.264` | 406 l | Real-time HP/Shield bars, combo meters, weapon slots. |
| **Main Game Loop (144Hz Physics)** | `16.265 - 18.164` | 1900 l | Delta timing, spatial queries, collision & render dispatch. |
| **Game State & Session Management** | `18.165 - 18.650` | 486 l | Run starts, game over flow, card selection, pause. |
| **Hangar, Tech Tree & Meta Menus** | `18.651 - 20.075` | 1425 l | Hangar ship selector, tech tree view, settings menu. |

---

## 2. `index.html` Class Hierarchy (40 Classes)

| Class Name | Inheritance | Exact Range | Lines | Quick Reference |
| :--- | :--- | :--- | :--- | :--- |
| `AudioEngine` | `-` | `4.271 - 5.222` | 952 | [Line 4271](file:///index.html#L4271) |
| `RelicPickup` | `-` | `7.617 - 7.642` | 26 | [Line 7617](file:///index.html#L7617) |
| `SpatialGrid` | `-` | `7.885 - 7.952` | 68 | [Line 7885](file:///index.html#L7885) |
| `Starfield` | `-` | `9.756 - 9.996` | 241 | [Line 9756](file:///index.html#L9756) |
| `ParticleSystem` | `-` | `10.008 - 10.389` | 382 | [Line 10008](file:///index.html#L10008) |
| `TextManager` | `-` | `10.393 - 10.553` | 161 | [Line 10393](file:///index.html#L10393) |
| `Player` | `-` | `10.556 - 12.012` | 1457 | [Line 10556](file:///index.html#L10556) |
| `Bullet` | `-` | `12.043 - 12.266` | 224 | [Line 12043](file:///index.html#L12043) |
| `EnemyBullet` | `extends Bullet` | `12.269 - 12.313` | 45 | [Line 12269](file:///index.html#L12269) |
| `WeaponBase` | `-` | `12.320 - 12.334` | 15 | [Line 12320](file:///index.html#L12320) |
| `BlasterWeapon` | `extends WeaponBase` | `12.337 - 12.398` | 62 | [Line 12337](file:///index.html#L12337) |
| `SpreadShotWeapon` | `extends WeaponBase` | `12.401 - 12.459` | 59 | [Line 12401](file:///index.html#L12401) |
| `PlasmaBeamWeapon` | `extends WeaponBase` | `12.462 - 12.496` | 35 | [Line 12462](file:///index.html#L12462) |
| `RailgunWeapon` | `extends WeaponBase` | `12.499 - 12.553` | 55 | [Line 12499](file:///index.html#L12499) |
| `HomingMissilesWeapon` | `extends WeaponBase` | `12.556 - 12.582` | 27 | [Line 12556](file:///index.html#L12556) |
| `TeslaCoilWeapon` | `extends WeaponBase` | `12.585 - 12.609` | 25 | [Line 12585](file:///index.html#L12585) |
| `OrbitBladesWeapon` | `extends WeaponBase` | `12.612 - 12.637` | 26 | [Line 12612](file:///index.html#L12612) |
| `GravityCannonWeapon` | `extends WeaponBase` | `12.640 - 12.662` | 23 | [Line 12640](file:///index.html#L12640) |
| `MineLayerWeapon` | `extends WeaponBase` | `12.665 - 12.685` | 21 | [Line 12665](file:///index.html#L12665) |
| `OrbitalSatelliteWeapon` | `extends WeaponBase` | `12.688 - 12.710` | 23 | [Line 12688](file:///index.html#L12688) |
| `HologramPrismWeapon` | `extends WeaponBase` | `12.713 - 12.735` | 23 | [Line 12713](file:///index.html#L12713) |
| `ShadowCloneWeapon` | `extends WeaponBase` | `12.738 - 12.757` | 20 | [Line 12738](file:///index.html#L12738) |
| `GatlingVulcanWeapon` | `extends WeaponBase` | `12.760 - 12.780` | 21 | [Line 12760](file:///index.html#L12760) |
| `WeaponManager` | `-` | `12.783 - 12.936` | 154 | [Line 12783](file:///index.html#L12783) |
| `EnemyBase` | `-` | `12.950 - 13.621` | 672 | [Line 12950](file:///index.html#L12950) |
| `Enemy` | `extends EnemyBase` | `13.624 - 13.969` | 346 | [Line 13624](file:///index.html#L13624) |
| `SwarmDroneEnemy` | `extends Enemy` | `13.972 - 14.051` | 80 | [Line 13972](file:///index.html#L13972) |
| `KamikazeEnemy` | `extends Enemy` | `14.054 - 14.080` | 27 | [Line 14054](file:///index.html#L14054) |
| `PhantomEnemy` | `extends Enemy` | `14.083 - 14.132` | 50 | [Line 14083](file:///index.html#L14083) |
| `AegisHeavyEnemy` | `extends Enemy` | `14.135 - 14.140` | 6 | [Line 14135](file:///index.html#L14135) |
| `BossEnemy` | `extends Enemy` | `14.143 - 14.148` | 6 | [Line 14143](file:///index.html#L14143) |
| `WaveManager` | `-` | `14.243 - 14.475` | 233 | [Line 14243](file:///index.html#L14243) |
| `XpGem` | `-` | `14.496 - 14.560` | 65 | [Line 14496](file:///index.html#L14496) |
| `ScrapPickup` | `-` | `14.634 - 14.710` | 77 | [Line 14634](file:///index.html#L14634) |
| `BlackHole` | `-` | `14.721 - 14.838` | 118 | [Line 14721](file:///index.html#L14721) |
| `LaserTurret` | `-` | `14.859 - 14.895` | 37 | [Line 14859](file:///index.html#L14859) |
| `HackZone` | `-` | `14.999 - 15.065` | 67 | [Line 14999](file:///index.html#L14999) |
| `HoloDecoy` | `-` | `15.070 - 15.158` | 89 | [Line 15070](file:///index.html#L15070) |
| `GravityAnchor` | `-` | `15.163 - 15.240` | 78 | [Line 15163](file:///index.html#L15163) |
| `SentryTurret` | `-` | `15.245 - 15.345` | 101 | [Line 15245](file:///index.html#L15245) |

---

## 3. `index.html` Core Engine Functions

| Function | Exact Range | Span | Context |
| :--- | :--- | :--- | :--- |
| `initPixiTextures()` | `5.347 - 6.184` | 838 l | Core Engine |
| `setupPixiContainers()` | `6.440 - 6.681` | 242 l | Core Engine |
| `clearEntityContainers()` | `6.685 - 6.741` | 57 l | Core Engine |
| `resize()` | `6.746 - 6.761` | 16 l | Core Engine |
| `triggerRumble()` | `7.108 - 7.139` | 32 l | Core Engine |
| `updateGamepad()` | `7.462 - 7.580` | 119 l | Core Engine |
| `triggerHitStop()` | `7.654 - 7.657` | 4 l | Core Engine |
| `resetRunStats()` | `7.728 - 7.764` | 37 l | Core Engine |
| `loadSettings()` | `8.109 - 8.122` | 14 l | Core Engine |
| `saveSettings()` | `8.124 - 8.130` | 7 l | Core Engine |
| `applyGraphicsPreset()` | `8.132 - 8.173` | 42 l | Core Engine |
| `loadAllProfiles()` | `8.290 - 8.335` | 46 l | Core Engine |
| `saveAllProfiles()` | `8.337 - 8.359` | 23 l | Core Engine |
| `checkAchievements()` | `9.136 - 9.142` | 7 l | Core Engine |
| `updateDOMHUD()` | `15.859 - 16.167` | 309 l | Core Engine |
| `gameLoop()` | `16.265 - 18.154` | 1890 l | Core Engine |
| `startGame()` | `18.165 - 18.285` | 121 l | Core Engine |
| `renderHangar()` | `18.651 - 18.764` | 114 l | Core Engine |
| `renderTechTree()` | `19.128 - 19.196` | 69 l | Core Engine |
| `gameOver()` | `19.756 - 19.838` | 83 l | Core Engine |

---

## 4. `js/fx/zortex_fx.js` Visual FX Subsystems (12 Modules)

| Module / Manager | Line Range | Lines | Visual Functionality |
| :--- | :--- | :--- | :--- |
| `QualityManager` | `9 - 129` | 121 l | Adaptive performance tier controller (<45 fps downshift, >=58 fps upshift). |
| `FXRegistry` | `131 - 171` | 41 l | Subsystem lifecycle registry, debug toggles and status inspection. |
| `BloomManager` | `173 - 262` | 90 l | Pixi v8 AdvancedBloomFilter bound strictly to pixiEmissiveLayer. |
| `NebulaManager` | `264 - 493` | 230 l | Procedural 4-octave FBM GLSL background nebula shader. |
| `TrailFXManager` | `495 - 590` | 96 l | MeshRope GPU weapon trails and ship propulsion exhaust. |
| `ExplosionFXManager` | `592 - 709` | 118 l | Zero-GC 5-stage explosion pooling (flash, ring, sparks, smoke, light). |
| `PostProcessFXManager` | `711 - 1.093` | 383 l | Unified fullscreen post-process (CRT, RGBSplit, shockwave, vignette). |
| `LightFXManager` | `1.096 - 1.255` | 160 l | 32-sprite pooled radial additive point lights. |
| `RimGlowManager` | `1.258 - 1.418` | 161 l | GlProgram RimGlowFilter applied strictly to shipBodyLayer. |
| `GatlingBeamFXManager` | `1.421 - 1.773` | 353 l | TilingSprite energy beams, spool-up dynamics and heat gradient. |
| `WeaponEvolutionCinematicManager` | `1.776 - 1.916` | 141 l | Weapon evolution hit-stop, shockwave, flash and HUD banner. |
| `DebugPanel` | `1.918 - 2.236` | 319 l | Tweakpane v4 (F2) live runtime shader and layer debugger. |

---
