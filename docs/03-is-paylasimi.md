# İş Paylaşımı

Frontend/backend diye ayırmak yerine **dikey dilim** kullanıyoruz: herkes kendi modülünün SQL'ini, API'sini ve ekranını yapar. Böylece üçümüz de veritabanı, backend ve frontend'e dokunur ve sunumda kendi kısmını anlatabilir.

| | Kişi A | Kişi B | Kişi C |
|---|---|---|---|
| **İsim** | (yazın) | (yazın) | (yazın) |
| **Modül** | Kimlik + Nöbet | Konum + Mama Noktası + Dashboard | Fidan + Bakım Türü + Bakım Kaydı |
| **Tablolar** | Gonulluler, GonulluNobetleri | Konumlar, MamaNoktalari | Fidanlar, BakimTurleri, BakimKayitlari |
| **Kural kodları** | G-1..4, N-1..7 | K-1, M-1..3 | F-1..4, B-1..9 |
| **SQL** | N-3 çakışma trigger'ı, N-6 kuralı, `vw_BugunNobetler` | `vw_GecikmisNoktalar`, raporlama sorguları | B-6 ve B-2 trigger'ları, `sp_BakimKaydiEkle` (transaction), `vw_GecikmisFidanlar` |
| **API** | Kayıt/giriş, nöbet CRUD | Konum ve nokta CRUD, dashboard verisi | Fidan CRUD, bakım ekle ve geçmiş |
| **Ekran** | Giriş/kayıt, nöbet takvimi, profil | Dashboard, konum listesi, nokta detayı | Fidan listesi, "Doldurdum/Suladım" akışı, bakım geçmişi |
| **Ortak sorumluluk** | Repo kurulumu, auth altyapısı, README | Figma tasarımı, ortak UI bileşenleri | Seed verisi, test senaryoları, rapor derlemesi |
| **Normalizasyon sunumu** | Örnek 1 ve 2 | Örnek 3 | Örnek 4 ve 5 + denormalizasyon gerekçesi |
| **Final sorguları** | `sorgular/10` (GROUP BY/HAVING) | `sorgular/11` (LEFT JOIN) | `sorgular/12` (alt sorgu), `sorgular/13` (transaction) |

**Kod incelemesi (çapraz):** A, B'nin PR'ını inceler. B, C'nin. C, A'nın.

## Haftalık plan (teslim tarihi netleşince güncellenecek)

| Hafta | Hedef |
|---|---|
| 1 | Repo, Figma wireframe, `01-02` SQL dosyaları (v2 şema), proje iskeleti, auth |
| 2 | Konum/Nokta/Fidan CRUD (API + ekran), seed verisi |
| 3 | Bakım akışı + B-6 trigger'ı, nöbet CRUD + N-3 trigger'ı |
| 4 | Dashboard, view'lar, stored procedure, filtreler |
| 5 | Entegrasyon testi, trigger senaryo testleri, hata mesajları |
| 6 | Rapor, sunum, demo provası |

**Öncelik sırası:** Vakit daralırsa önce SQL, trigger testleri ve demo senaryosu bitirilir, arayüz cilası en sona kalır.

## Başlangıç Issue listesi

Bunları GitHub Issues olarak açıp Projects panosuna (To do / In progress / Review / Done) koyun.

**Ortak**
- [ ] Repo kur, dalları (`main`, `develop`) oluştur, dal korumasını aç (A)
- [ ] Figma tasarımı: ana prompt + 7 ekran (B)
- [ ] Final yönergesi gelince `05-final-eslestirme.md` doldur (C)

**Kişi A**
- [ ] 01-02 SQL dosyalarını repoya al, üç bilgisayarda çalıştır
- [ ] `trg_Nobet_Cakisma` (N-3) + SSMS testi
- [ ] N-6 pasif gönüllü kuralı
- [ ] Auth: kayıt, giriş, BCrypt, JWT (G-2, G-4)
- [ ] Nöbet CRUD API + N-4 uyarısı
- [ ] Giriş/kayıt ve nöbet takvimi ekranları

**Kişi B**
- [ ] Konum ve mama noktası CRUD API
- [ ] `vw_GecikmisNoktalar` (durum hesabı)
- [ ] Dashboard API ve ekranı
- [ ] Konum listesi ve nokta detayı ekranları
- [ ] `sorgular/11_left_join.sql`

**Kişi C**
- [ ] `trg_Bakim_SonTarih` (B-6: INSERT, UPDATE, DELETE) + test
- [ ] `trg_Bakim_Uyum` (B-2, M-3, F-4) + test
- [ ] `sp_BakimKaydiEkle` (transaction)
- [ ] Fidan CRUD API, bakım API (B-7, B-8)
- [ ] Fidan listesi ve "Doldurdum/Suladım" ekranları
- [ ] `sorgular/12` ve `13`, seed verisi
