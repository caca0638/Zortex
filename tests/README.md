# Smoke Test

Gerçek `app.py` sunucusunu başlatır ve headless Chromium ile oyunu açar.

## Gereksinim
```
pip install playwright
playwright install chromium
```

## Çalıştırma
```
python tests/smoke_test.py
```

- Ekran görüntüleri: `tests/artifacts/`
- Başarılı çıktı son satırı: `PASS`
- Başarısızsa `FAIL` + JSON içinde `page_errors`, `console_errors`, `http_errors`

Test; WebGL başlatma, asset yükleme, run başlatma, otomatik ateş,
level-up kartı, pause/resume ve `/api/save` GET akışlarını kapsar.
