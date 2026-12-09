# Çalışma Kuralları

## Dallar

- `main`: korumalı, sadece çalışan ve sunuma hazır sürüm.
- `develop`: entegrasyon dalı, herkes buradan dal açar.
- `feature/<modul>-<is>`: tek bir iş için dal. Örnek: `feature/nobet-cakisma-trigger`, `feature/fidan-listesi-ekrani`.

`main` ve `develop` dallarına doğrudan push yok. Her iş: **Issue → dal → PR → onay → birleştirme**.

GitHub ayarı: Settings → Branches → Add rule (`main` ve `develop` için): *Require a pull request before merging* + *Require approvals (1)*.

## Commit mesajı

Ön ek + kısa Türkçe açıklama:

| Ön ek | Ne zaman |
|---|---|
| `feat:` | yeni özellik, ekran, endpoint |
| `fix:` | hata düzeltme |
| `db:` | SQL dosyası değişikliği |
| `docs:` | dokümantasyon |
| `style:` | sadece görünüm/biçim |

Örnek: `db: nöbet çakışma trigger'ı eklendi`

## Pull Request

- Başlıkta ilgili kural kodunu yaz (örn. `N-3`), Issue'yu bağla (`Closes #12`).
- En az 1 kişi inceler. İnceleme sırası: A → B'yi, B → C'yi, C → A'yı.
- PR'ı açan kişi kendi PR'ını birleştirmez, onaylayan birleştirir.

## Veritabanı kuralı (önemli)

Şema değişikliği **SSMS'te elle yapılmaz**. Değişiklik `database/` içindeki SQL dosyasına yazılır, PR ile gelir. Diğerleri `git pull` yapıp `calistir` dosyasını çalıştırır. Böylece üç bilgisayardaki veritabanı birebir aynı kalır.

## Bitti sayılma ölçütü (Done)

- [ ] SQL dosyaları temiz bir veritabanında baştan sona hatasız çalışıyor
- [ ] İlgili iş kuralı (örn. N-3) SSMS'te elle denendi, hem geçen hem engellenen durum
- [ ] API Postman veya Swagger'dan denendi
- [ ] Ekran telefon boyutunda denendi
- [ ] `docs/` içindeki ilgili kural veya akış güncel
- [ ] PR en az 1 kişi tarafından onaylandı
