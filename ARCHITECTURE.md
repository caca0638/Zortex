# ZORTEX Architecture

## Tek kaynak kuralı
Yayın kaynağı **`zort/`** (git deposu). Başka bir oyun kopyası tutulmaz.
`dist/` yalnızca `tools/build_release.py` çıktısıdır, elle düzenlenmez.

## Katmanlar
```
index.html
├── inline <script>        # oyun döngüsü, Player, Wave, HUD (15.8k satır — teknik borç)
└── js/ (IIFE modülleri, window üzerinden kayıt)
    ├── core/       # pool, kamera, profiler, RNG, save şeması, asset loader
    ├── audio/      # broker + motor
    ├── fx/         # post-process, bloom, partikül
    └── gameplay/   # düşman, dalga, meta ilerleme, envanter, olaylar
```

Yayın kopyasında `js/**` tek `js/zortex.bundle.js` dosyasına birleştirilir
(kaynak sırası korunur, esbuild ile minify edilir). Geliştirmede ayrı dosyalar yüklenir.

## Kurallar
1. Yeni sistem `js/` altına modül olarak eklenir; `index.html` yalnızca ince kancalar içerir.
2. Global (`window.X`) yalnızca modül kökünde tanımlanır; modül içinde başka modülün
   globaline doğrudan yazılmaz. Bağımlılıklar `window.ZortexContext.get('player')` ile
   okunur; okunacak adlar `ctx.expect(name, modül)` ile bildirilir, böylece eksik
   bağımlılık sessizce `undefined` olmak yerine bir kez uyarı verir. Kritik
   bağımlılıklar için `require()` kullanılır (eksikse hata verir). Yazma `ctx.set()` ile.
   Mevcut borç `tests/arch_budget.json` ile sabitlenmiştir.
3. Kayıt (save) şeması tek kaynaktan türetilir:
   - sözleşme: `save_schema.json`
   - tarayıcı: `js/core/save_schema.js`
   - Electron: `desktop/save_schema.cjs`
   - Python: `app.py` → `is_valid_save_schema`
   Üçü de `tests/fixtures/save_cases.json` ile test edilir; kurallar ayrışırsa test kırılır.
4. Save yazımı atomiktir (`os.replace` / tmp + rename); 1 MB gövde limiti korunur.
5. Yeni bağımlılık eklenmez; her şey offline çalışır.

## Komutlar
| Komut | İş |
|---|---|
| `npm test` | syntax + mimari + unit + şema + smoke |
| `npm run lint` | ESLint (js, desktop, scripts) |
| `npm run test:unit` | node:test (RNG, pool, save, context) |
| `npm run test:schema` | Python/JS/Electron şema parity |
| `npm run test:smoke` | gerçek `app.py` + headless Chromium |
| `npm run test:boss` | 4 biyom boss'u + faz geçişi probe'u |
| `npm run test:systems` | 6 olay tipi + füzyon sektörü probe'u |
| `npm run check:arch` | modül başına global referans bütçesi (AST) |
| `npm run build:web` | `dist/ZORTEX_Cyber_Survivor` + ZIP |
| `npm run build:exe` | `dist/win-unpacked/Zortex.exe` + self-test |

## Bilinen teknik borç
- `index.html` içinde ~15.6k satır inline JS ve ~39 sınıf; kademeli olarak modüllere taşınmalı.
  Taşınanlar: `TextManager` (`js/core/text_manager.js`).
- Ölçüm `tools/arch_report.mjs` ile AST tabanlıdır (parametre/yerel değişken sayılmaz).
- Tüm `js/` modülleri artık global oyun değişkenlerini (`player`, `enemies`, `particles`, `audio`, ...)
  doğrudan okumuyor; erişim `ZortexContext` (`dep`) üzerinden. Bütçe 0'dır, yeni ihlal build'i kırar.
- `window.` kullanımı modül başına sabitlenmiştir; artış `check:arch` hatası verir.
- Oyun döngüsü smoke test ile, boss ve olay/füzyon sistemleri ayrı probe'larla doğrulanıyor;
  inline `index.html` sınıfları için modül bazlı entegrasyon testi yok.
