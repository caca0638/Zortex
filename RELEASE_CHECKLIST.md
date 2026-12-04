# Yayın Kontrol Listesi

Tek kaynak depo: **`zort/`** (git). `zort_backup_144hz/` arşivdir; release bundan üretilmez.
Yayın kopyası yalnızca `python tools/build_release.py` ile üretilir; elle düzenlenmez.

## 1. Kod doğrulama
- [ ] `npm run lint` → 0 hata
- [ ] `npm run check` → `PASS`
- [ ] `npm run check:arch` → `PASS`
- [ ] `npm run test:unit` → 20/20
- [ ] `npm run test:schema` → `PASS (14 fixture)`
- [ ] `npm run test:smoke` → `PASS`
- [ ] `npm run test:boss` → `PASS` (4 boss, faz 1→2→3)
- [ ] `npm run test:systems` → `PASS` (6 olay + füzyon)
- [ ] `npm run test:smoke -- --dir ../dist/ZORTEX_Cyber_Survivor` → `PASS`

## 2. Build
- [ ] `VERSION` güncel
- [ ] `CHANGELOG.md` güncel
- [ ] `python tools/build_release.py`
- [ ] `dist/ZORTEX_Cyber_Survivor/BUILD_INFO.txt` kontrol edildi
- [ ] ZIP açılıp `ZORTEX_OYNA.bat` ile bir kez çalıştırıldı

## 3. Oyun içi kabul
- [ ] Ana menü + profil seçimi açılıyor
- [ ] Yeni run başlıyor, HUD canlı güncelleniyor
- [ ] Silah değiştirme, level-up kartı, pause/resume çalışıyor
- [ ] F3 profiler açılıyor; kapatınca FPS etkisi yok
- [ ] Alt+F4 / pencere kapatma sunucuyu temiz kapatıyor

## 4. Kayıt
- [ ] Hurda kazanma/harcama kalıcı
- [ ] Profil değişiminde loadout ayrı kalıyor
- [ ] `GET /api/save` 200
- [ ] Geçersiz POST 400 (şema koruması)
- [ ] Eski `zortex_meta_progression_v2` yedeği olan makinede migrasyon çalışıyor

## 5. Güvenlik
- [ ] `app.py` yalnızca `127.0.0.1` dinliyor
- [ ] Host/Origin doğrulaması aktif
- [ ] 1 MB gövde limiti aktif
- [ ] Save yazımı atomik (`os.replace`)

## 6. Windows EXE (Electron)
- [ ] `npm run build:exe` → `[ZORTEX_EXE_VERIFY_PASS]`
- [ ] `Zortex.exe --verify-exe` → health içinde `VERSION` ile aynı sürüm
- [ ] EXE dosya sürümü `VERSION` ile aynı, ürün adı `Zortex: Cyber Survivor`
- [ ] `zort\dist\Zortex-Windows-v<version>.zip` üretildi ve açılıp test edildi

## 7. Paket
- [ ] `tools/`, `tests/`, `docs/`, `scripts/`, `node_modules/` release ZIP'ine dahil değil
- [ ] `js/` yerine tek `js/zortex.bundle.js` var (release)
- [ ] Lisans dosyaları (`LICENSE`) korunuyor
