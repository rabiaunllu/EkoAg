# database/

Veritabanının **tek doğru kaynağı** bu klasördeki SQL dosyalarıdır. SSMS'te elle tablo/sütun değiştirmeyin, değişikliği dosyaya yazıp PR açın.

## Dosyalar (çalışma sırası)

| Dosya | İçerik | Sahip |
|---|---|---|
| `00_olustur.sql` | Veritabanını sıfırdan kurar | A |
| `01_tablolar.sql` | Ara rapordaki 7 tablo | A |
| `02_alter_v2.sql` | Ara rapor ALTER'ları + v2 sütunları, indexler | A |
| `03_triggerlar.sql` | N-3 hazır, diğerleri TODO | A / C |
| `04_viewlar.sql` | Gecikmiş nokta/fidan, bugünkü nöbetler (TODO) | B / C / A |
| `05_procedurelar.sql` | `sp_BakimKaydiEkle` (TODO) | C |
| `06_seed.sql` | Örnek veri (tarihler bugüne göre) | C |
| `sorgular/` | Final için GROUP BY, LEFT JOIN, alt sorgu, transaction, JOIN | A, B, C |

## Kurulum

1. SQL Server (Developer veya Express) ve SSMS kur.
2. `calistir.bat` dosyasını çalıştır. Windows kimlik doğrulaması kullanmıyorsan dosyanın içindeki `AUTH` satırını değiştir.
3. SSMS'te `localhost`'a bağlan, `EkoAgDB` altında 7 tabloyu görmelisin.
4. API açıksa yeniden başlat (veritabanı yeniden kurulunca bağlantılar kopar).

**Mac / Linux:** SQL Server'ı Docker ile çalıştır:

```
docker run -e ACCEPT_EULA=Y -e MSSQL_SA_PASSWORD='Sifre123!' -p 1433:1433 -d mcr.microsoft.com/mssql/server:2022-latest
```

Ardından `SA_PASSWORD='Sifre123!' ./calistir.sh`. Bağlanmak için Azure Data Studio kullan. `sqlcmd` için `mssql-tools18` paketi gerekir.

## SQL yazarken dikkat

- **Türkçe karakter:** Metin değerlerinde `N'...'` ön eki kullan (nvarchar sütunlar için). `sqlcmd` komutlarında `-f 65001` var, silme.
- **GO:** `CREATE TRIGGER`, `CREATE VIEW`, `CREATE PROCEDURE` kendi batch'inin ilk komutu olmalı, arasına `GO` koy.
- **Hata olursa dur:** `sqlcmd` komutlarındaki `-b` bunun için, silme.
- **Yeni sütunu aynı batch içinde kullanma:** `ALTER TABLE ... ADD` ile `GO` arasında sütunu başka komutta kullanamazsın.
- **Trigger:** `inserted` tablosu üzerinden, çok satırlı INSERT'e dayanıklı yaz. Hata için `THROW 5000x, N'mesaj', 1;` (numaralar: `docs/01-is-kurallari.md`).
- **Yeni ID için:** Tabloda trigger varsa `OUTPUT INSERTED` yerine `SCOPE_IDENTITY()` kullan.
- **Her trigger'ı hem geçen hem engellenen durumla elle dene** ve sonucu PR'a yaz.

> Bu dosyalar bir SQL Server üzerinde henüz çalıştırılmadı. İlk kurulumda bir hata çıkarsa düzeltip PR açın. `sqlcmd` "-C" için "invalid argument" derse eski sürümdür, `-C` seçeneğini kaldırın.
