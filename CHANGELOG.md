# ZORTEX: Cyber Survivor — Changelog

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
