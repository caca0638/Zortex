# ZORTEX: Cyber Survivor — Changelog

## 1.1.9 — TextManager Modüle Taşındı

### Mimari
- `TextManager` (hasar sayısı / bildirim metni havuzu, ~160 satır) `index.html`'den
  `js/core/text_manager.js` modülüne taşındı. Davranış birebir korundu.
- Bağımlılıklar `ZortexContext` üzerinden: `pixiTextContainer`, `hexToPixiColor`.
  Modül `window.TextManager` olarak kaydedilir; `index.html` aynı isimle kullanmaya devam eder.
- `index.html` 162 satır kısaldı; inline monolit borcu azaldı.
- `tools/build_release.py` REQUIRED listesine yeni modül eklendi.

### Testler
- `TextManager` için 4 unit test: sprite havuzu, yakın hasar birleştirme,
  uzak hasar ayrımı, süre bitince havuza dönüş. Unit test 20 → **24**.

## 1.1.8 — Sıfır Global Referans

### Mimari
- Tüm `js/` modüllerinde global oyun değişkeni referansı **0**. (AST ölçümü, 22 modül)
- Son kalan modüller `ZortexContext` erişimine geçti: `enemy_registry`, `fusion_sector`,
  `zortex_fx`, `gamemode_audio`, `skill_mutations`, `threat_system`.
- `inventory_chest_system` (117 → 0) ve `events_enemies_system` (75 → 0).
- `tools/rewrite_globals.mjs`: kapsam analiziyle güvenli, toplu `dep()` dönüşümü
  (atama hedefleri ve object shorthand otomatik atlanır).
- `arch_budget.json`: global referans tavanı **0**; `window.` sayıları mevcut değerde
  sabitlendi. Yeni ihlal `npm test`'i kırar.

## 1.1.7 — Ölçüm Doğruluğu ve Kalan Modüller

### Ölçüm
- `tools/arch_report.mjs`: mimari ölçüm artık **AST tabanlı** (ESLint kapsam analizi).
  Fonksiyon parametreleri, yerel değişkenler, yorumlar ve metin sabitleri global
  referans sayılmıyor. Önceki regex ölçümü örneğin `player` parametresini global sayıyordu.
- Gerçek global referans: **248** (önceki regex ölçümü 732, yanlış pozitifler dahil).
- `tools/arch_report.py` artık yeni araca delege eden uyumluluk sarmalayıcısı.

### Mimari
- `gamemode_audio_system.js`: 46 → **4** global referans.
- `profiler_system.js`: 39 → **0**.
- `camera_system.js`: 15 → **0**.
- `cyber_audio_engine.js`: 63 → **0**.
- Toplam (AST): **248**.

## 1.1.6 — FX ve Meta İlerleme Modülleri

### Mimari
- `zortex_meta_progression.js`: 78 → **34** global referans; `window.` kullanımı 84 → **2**.
- `zortex_fx.js`: 84 → **59** global referans; `window.` kullanımı 209 → **153**.
- Toplam global referans 801 → **732**.
- `gameState`, `selectedShipClass`, `hitStopTimer`, `screenShake` yazımları `depSet()` üzerinden.
- `zortex_fx` içindeki relic sesi `typeof audio` koruması `dep('audio')` oldu.

## 1.1.5 — Skill/Mutation ve Envanter Modülleri

### Mimari
- `skill_mutations_nemesis.js`: 260 → **82** global referans (251 okuma context'e taşındı).
- `inventory_chest_system.js`: 152 → **148** (65 okuma taşındı; kalan ağırlık `gameState`/`player`).
- Toplam global referans 1.017 → **801**.
- `gameState` ve `screenShake` yazımları `depSet()` üzerinden; okuma ve yazma tek noktada.

### Testler
- `systems_probe` genişletildi: Nemesis kaydı + spawn, sandık açma + ödül alma.
- Tümü PASS: 6 olay tipi, füzyon meteor/warp, nemesis, sandık; 0 hata, 0 context uyarısı.

## 1.1.4 — Olay ve Füzyon Modülleri

### Mimari
- `fusion_sector_system.js`: 94 → **57** global referans (67 okuma context'e taşındı).
- `events_enemies_system.js`: 137 → **109** global referans (107 okuma context'e taşındı).
- Toplam global referans 1.082 → **1.017**.

### Doğrulama
- `npm test` tam PASS; `boss_probe` 4 boss + faz geçişi PASS.
- Yeni `tests/systems_probe.py`: 6 olay tipi + füzyon sektörü (meteor, warp) PASS.
- `events_enemies_system` içindeki 17 `typeof audio` koruması `dep('audio')`'ya taşındı.

## 1.1.3 — Bağımlılık Katmanı Genişletme

### Mimari
- `ZortexContext`'e `expect()` / `set()` / `missing()` eklendi. `get()` artık bildirilen
  ama bulunamayan bağımlılık için **bir kez** uyarı veriyor (sessiz `undefined` yok).
- `biome_bosses.js`: 50 → **5** global referans (`dep`/`depSet` erişimi).
- `enemy_registry.js`: 52 → **31** global referans.
- `tools/arch_report.py` artık yorum ve metin sabitlerini ayıklıyor; `dep('audio')` gibi
  erişimler global referans sayılmıyor. `--update` bütçeyi mevcut değere **eşitliyor**
  (eskiden yalnızca büyütebiliyordu, bütçe asla sıkılaşmıyordu).

### Testler
- `tests/boss_probe.py`: 4 biyom boss'unu gerçekten spawn eder, faz 1→2→3 geçişini
  doğrular, sayfa hatası ve context uyarısı olmadığını kontrol eder.
- Unit test 18 → **20** (`set`, `expect`/`missing`/uyarı davranışı).

## 1.1.2 — Lint ve Bağımlılık Katmanı

### Araçlar
- ESLint (flat config) eklendi: `npm run lint` → 0 hata, 0 uyarı.
- Kurallar: `no-undef`, `no-dupe-keys`, `no-redeclare`, `no-unreachable`, `no-self-assign`,
  `no-cond-assign`, `no-fallthrough`, `no-unused-vars`.
- `npm run check` + `npm run lint` + `check:arch` birlikte çalışıyor.

### Düzeltmeler
- `js/core/localization.js`: her dilde tekrarlanan `ach_completed`, `ach_locked`, `tp_reward`
  anahtarları kaldırıldı (değerler aynıydı).
- Kullanılmayan 3 değişken temizlendi (`biome_bosses`, `events_enemies_system`, `gamemode_audio_system`).

### Mimari
- `js/core/game_context.js`: bağımlılık erişim katmanı (`get`/`require`/`register`).
  Modüller global değişkenlere doğrudan erişmek yerine buradan okuyabilir.
- `threat_system` bu katmana geçirildi (partikül erişimi).
- `game_context` için 4 unit test eklendi (toplam 18).

## 1.1.1 — Mimari ve Test Altyapısı

### Düzeltmeler
- Günlük koşu tamamlama kaydı: `dateKey` boşken üretilen anahtar (sayısal tohum) ile
  okunan anahtar (tarih) uyuşmuyordu; tamamlama hiç kaydedilmiyordu. `getDayKey()` eklendi.
- `savedAt: true` Python doğrulayıcısında kabul ediliyordu (bool/int karışması); reddediliyor.

### Mimari
- Tek kaynak depo: `zort/` (git). `ZORTEX_Standalone_Oyun/` kopyası kaldırıldı.
- Save şeması tek kaynak: `save_schema.json` + `js/core/save_schema.js` + `desktop/save_schema.cjs`;
  üç doğrulayıcı ortak fixture setiyle test ediliyor.
- Release build allowlist'e geçti: yalnızca yayın dosyaları kopyalanıyor.
- JS modülleri yayın kopyasında tek `js/zortex.bundle.js` dosyasında birleştiriliyor (esbuild minify).
- `tools/arch_report.py` + `tests/arch_budget.json`: global bağımlılık bütçesi.

### Testler
- `tests/unit/` (node:test): RNG, ObjectPool/PixiSpritePool, save şeması — 14 test.
- `tests/test_save_schema.py`: Python/JS/Electron şema parity (14 fixture).
- `npm run test`: syntax + mimari + unit + şema + smoke.
- `tests/smoke_test.py --dir <klasör>`: dist çıktısını doğrudan test eder.

## 1.1.0 — Performans ve Yayın Hazırlığı

### Performans
- HUD her karede DOM'a yazılmıyor: referans önbelleği + dirty-diff + ~12,5 Hz throttle.
- Mermi döngülerinde kamera/zoom/cull hesapları döngü dışına alındı.
- Profiler paneli kapalıyken ağır istatistik/sort tamamen atlanıyor; açıkken 300 ms'de bir güncelleniyor.
- Düşman, gölge, XP gem ve hurda sprite'ları merkezi `PixiSpritePool` üzerinden yeniden kullanılıyor.
- Oyun içi `backdrop-filter: blur()` katmanları kaldırıldı (menü/overlay'lerde kaldı).
- Kara delik statik halkaları `generateTexture` ile önbelleğe alındı.
- Ekran dışı/uzak düşmanlar için hafif AI modu; donma/flash sayaçları korunuyor.

### Yükleme ve bellek
- Tam sprite atlasları yerine yalnızca kullanılan 5 PNG yükleniyor.
- Ses bankası tembel (lazy) decode'a alındı; ilk çalmada yükleniyor.
- Kullanılmayan 1.114 asset dosyası (24,3 MB) release dışına alındı; kalan asset boyutu ~1,9 MB.
- Havuz taşmasında canlı sprite çalınması engellendi (yumuşak tavan).
- Havuz geri dönüşüm metrikleri düzeltildi.

### Kayıt
- Hurda (Scrap) tek otorite: `zortex_profiles[aktif].meta.scrap`.
- Loadout (gemi/silah/çip) tek otorite: `zortex_profiles[aktif].loadout`.
- Eski `zortex_meta_progression_v2` yalnızca tek seferlik migrasyon/fallback.
- Profil değişiminde loadout otomatik yeniden yükleniyor.
- Satın alma akışları atomik `spendScrap()` kullanıyor; yetersiz bakiyede işlem yapılmıyor.
- Geçersiz save POST'ları şema doğrulamasıyla reddediliyor (app.py).

### Temizlik
- Kullanılmayan Canvas 2D `draw(ctx)` yolları kaldırıldı (~831 satır).
- Inline kamera sınıfı yerine tek kaynak `js/core/camera_system.js`.
- `GPUSpriteAtlas` / `ctx` yolları no-op seviyesine indirildi.
