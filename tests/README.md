# Testler

## 1. Unit testler (`tests/unit/`)
Node'un yerleşik test runner'ı ile tarayıcı modülleri `vm` içinde yüklenir.
Harici bağımlılık yok.

```
npm run test:unit
```

Kapsam: RNG (mulberry32, günlük koşu), ObjectPool, PixiSpritePool,
save şeması (JS + Electron parity), game context, TextManager.

## 2. Save şema parity (`tests/test_save_schema.py`)
`tests/fixtures/save_cases.json` fixture'ları üç doğrulayıcıya uygulanır:
Python (`app.py`), tarayıcı (`js/core/save_schema.js`), Electron (`desktop/save_schema.cjs`).

```
npm run test:schema
```

## 3. Smoke test (`tests/smoke_test.py`)
Gerçek `app.py` sunucusunu başlatır, headless Chromium ile oyunu açar.

```
npm run test:smoke
npm run test:smoke -- --dir ../dist/ZORTEX_Cyber_Survivor
```

- Ekran görüntüleri: `tests/artifacts/`
- Başarılı çıktı son satırı: `PASS`
- Başarısızsa `FAIL` + JSON içinde `page_errors`, `console_errors`, `http_errors`

## 4. Mimari bütçe (`tools/arch_report.py`)
Modül başına `window.` ve global oyun değişkeni referanslarını **AST** ile ölçer;
fonksiyon parametreleri, yerel değişkenler, yorumlar ve metin sabitleri sayılmaz.
`tests/arch_budget.json` sınırını aşan modülde hata verir. Global referans bütçesi **0**'dır:
modüller global oyun değişkenlerini `ZortexContext` üzerinden okumalıdır.

```
npm run check:arch
node tools/arch_report.mjs --update   # bütçeyi mevcut değerlere eşitler
```

## 5. Boss probe (`tests/boss_probe.py`)
Dört biyom boss'unu gerçekten spawn eder, `enterPhaseTwo`/`enterPhaseThree`
geçişlerini tetikler, sayfa hatası ve `ZortexContext` eksik bağımlılık uyarısı
olmamasını doğrular.

```
npm run test:boss
```

## 6. Sistem probe (`tests/systems_probe.py`)
Altı zamanlanmış olay tipini (`meteor_shower`, `swarm_wall`, `containment_ring`,
`gold_drone`, `cyber_storm`, `bonus_room`) başlatır; füzyon sektöründe meteor
fırtınası ve sektör warp'ını tetikler; Nemesis spawn'ını ve sandık açma/ödül
alma akışını doğrular.

```
npm run test:systems
```
