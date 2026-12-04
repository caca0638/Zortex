# Yayın Kontrol Listesi

Tek kaynak depo: **`ZORTEX_Standalone_Oyun/`**. `zort/` geliştirici deposu,
`zort_backup_144hz/` arşivdir; release bunlardan üretilmez.

## 1. Kod doğrulama
- [ ] `python tools/check_syntax.py` → `PASS`
- [ ] `python tests/smoke_test.py` → `PASS`
- [ ] `run_checks.bat` (ikisini birlikte çalıştırır)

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
- [ ] `zort\` kaynağı yayın sürümüyle aynı (`index.html`, `js/`, `assets/`)
- [ ] `zort\dist\win-unpacked\Zortex.exe` güncel sürümden üretildi (asar içinde `VERSION` ile aynı `index.html`)
- [ ] `Zortex.exe --verify-exe` → `[ZORTEX_EXE_VERIFY_PASS]`
- [ ] EXE dosya sürümü `1.1.0`, ürün adı `Zortex: Cyber Survivor`
- [ ] `zort\dist\Zortex-Windows-v1.1.0.zip` üretildi ve açılıp test edildi

## 7. Paket
- [ ] `tools/` ve `tests/` release ZIP'ine dahil değil
- [ ] Kullanılmayan asset arşivi (`_asset_archive_*`) ZIP dışında
- [ ] Lisans dosyaları (`License.txt`) korunuyor
