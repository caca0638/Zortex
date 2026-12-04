# Performans Notları (v1.1.0)

## Ölçüm ortamı
- Chromium (headed, gerçek GPU), viewport 1600×900
- GPU: Intel Iris Xe Graphics (ANGLE / Direct3D11)
- Sahne: Dalga 1 combat, otomatik ateş açık, 20 örnek × 500 ms

## Sonuç
| Metrik | Değer |
|---|---|
| Ortalama FPS | **142,1** |
| Minimum FPS | 129 |
| Maksimum FPS | 144 (144 Hz cap) |
| Aktif havuz nesnesi | 30 |
| Havuzdan geri kazanılan sprite | 69 |

Not: Headless/SwiftShader ölçümleri (7–20 FPS) yazılım rasterizasyonu
kullandığı için performans göstergesi değildir; yukarıdaki tablo gerçek GPU
sonucudur.

## Uygulanan başlıca optimizasyonlar
- HUD: cache + dirty-diff + 12,5 Hz throttle
- Mermi döngülerinde loop-invariant kamera/cull
- Profiler gizliyken sıfır ek maliyet
- Düşman/gem/hurda için merkezi sprite havuzu
- Oyun içi backdrop blur kaldırıldı
- Atlas yerine 5 kullanılan PNG; lazy audio decode
- Kara delik statik doku cache
- Uzak düşman hafif AI
- Asset boyutu 26,2 MB → 1,93 MB

## Yeniden ölçüm
```
python tests/smoke_test.py          # fonksiyonel
# GPU FPS için headed tarayıcıda F3 profiler veya harici ölçüm aracı
```
