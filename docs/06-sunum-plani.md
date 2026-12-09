# Sunum Planı

Süreleri hocanın verdiği süreye göre ayarlayın. Aşağıdakiler taslak.

**Düzen:** Ekranı ikiye bölün: bir yanda uygulama, bir yanda SSMS. Her şeyi bir olayla ve onun veritabanındaki karşılığıyla gösterin. Asıl odak veritabanı ve ilişkiler, arayüz bunu göstermek için araç.

| # | Bölüm | Süre | Kim anlatır | İçerik |
|---|---|---|---|---|
| 1 | Proje ve problem | 1 dk | C | WhatsApp dağınıklığı, amaç, "yönetici yok, kurallar veritabanında" kararı |
| 2 | ER diyagramı | 1 dk | B | SSMS Database Diagrams: 7 tablo, FK çizgileri, 1:N ve GonulluNobetleri üzerinden N:M |
| 3 | Normalizasyon | 3-4 dk | A: Örnek 1, 2 / B: Örnek 3 / C: Örnek 4, 5 | Ham tablo → anomaliler → ayrışmış tablo. Sonunda "bu tabloları uygulamada kullanıyoruz" |
| 4 | Denormalizasyon gerekçesi | 1 dk | C | `SonBakimTarihi` türetilmiş veri, performans için tutuluyor, trigger ile tutarlı (3NF resmen bozulmuyor) |
| 5 | DDL | 1-2 dk | A | SSMS'te kısıtlar: PK, FK, UNIQUE, CHECK, DEFAULT. ALTER ile eklenen v2 sütunları |
| 6 | Canlı demo | 5-6 dk | Herkes kendi kuralını | `02-is-akislari.md` içindeki 7 adım |
| 7 | DML ve sorgular | 2 dk | Herkes kendi sorgusunu | `database/sorgular/` içinden: GROUP BY/HAVING (A), LEFT JOIN (B), alt sorgu ve transaction (C) |
| 8 | Sonuç | 30 sn | B | Ara rapordan farklar, öğrendiklerimiz |

## Demo öncesi kontrol listesi

- [ ] `calistir.bat` çalıştırıldı, `EkoAgDB` temiz seed verisiyle kuruldu
- [ ] **API yeniden başlatıldı** (veritabanı yeniden kurulunca bağlantı kopar)
- [ ] Demo adımları baştan sona bir kez prova edildi
- [ ] SSMS'te önceden açık sekmeler: `BakimKayitlari`, `MamaNoktalari`, `GonulluNobetleri`, `vw_GecikmisNoktalar`
- [ ] Adım 6 (kategori uyumsuzluğu) için Postman isteği veya SSMS sorgusu hazır
- [ ] ER diyagramı SSMS'te hazır, ekran görüntüsü yedekte
- [ ] Hata çıkarsa yedek: önceden çekilmiş ekran görüntüleri

## Beklenen sorular

| Soru | Cevap |
|---|---|
| Yönetici neden yok? | Birbirini tanımayan gönüllüler için tek kişiye yöneticilik vermek işleyişi yavaşlatır. Kurallar veritabanı kısıtları ve trigger'larla uygulanıyor |
| Kötü niyetli biri yanlış veri girerse? | Hiçbir şey silinmez, pasife alınır (G-3, M-3). Her kayıt "kim, ne zaman" ile tutulur. Gönüllü yalnızca kendi kaydını düzenler |
| `SonBakimTarihi` neden ayrıca tutuluyor? | Türetilmiş veri. Her sorguda MAX hesaplamamak için tutuluyor, trigger (INSERT/UPDATE/DELETE) tutarlı tutuyor |
| Neden bakım kaydı nöbete bağlı değil? | Gönüllüler nöbet dışında da acil durumda bakım girebilsin (B-5) |
| Ara rapordan ne değişti? | `docs/rapor/README.md` içindeki değişiklik tablosu |
