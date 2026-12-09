# İş Akışları

## A-1 Kayıt ve giriş
1. Gönüllü formu doldurur: Ad, Soyad, Telefon, E-posta, Şifre.
2. `POST /api/auth/kayit`: doğrulama, şifre hash'lenir, `INSERT INTO Gonulluler`.
3. UNIQUE ihlali olursa 409 döner, ekranda "Bu e-posta zaten kayıtlı".
4. Giriş: `POST /api/auth/giris`: e-posta bulunur, hash doğrulanır, AktifMi = 1 kontrol edilir, token üretilir.

## A-2 Bakım kaydı girme (ana akış)
1. Gönüllü dashboard'da veya nokta/fidan detayında "Doldurdum / Suladım" butonuna basar.
2. Ekran, bakım türünü BakimTurleri'nden (hedefin kategorisine göre) seçtirir.
3. `POST /api/bakim`: hedef (noktaId veya fidanId), bakimTurId, aciklama, onay (varsayılan false). GonulluID token'dan alınır.
4. API B-7'yi kontrol eder. Yakın zamanda bakım varsa 409 + `onayGerekli: true` döner, ekran onay sorar. Onaylanırsa istek `onay: true` ile tekrarlanır.
5. `INSERT INTO BakimKayitlari`. Trigger B-2 ve M-3/F-4 kontrollerini yapar, uygun değilse işlemi geri alır.
6. Trigger B-6 SonBakimTarihi'ni günceller.
7. API 201 döner, ekranda bildirim çıkar, kartın durumu Güncel olur.

## A-3 Bakım kaydı düzenleme / silme
1. Yalnızca kaydı giren gönüllü ve 24 saat içinde (B-8). Değilse 403.
2. UPDATE veya DELETE yapılır, trigger B-6 SonBakimTarihi'ni yeniden hesaplar.

## A-4 Nöbet ekleme
1. Gönüllü konum, tarih, başlangıç ve bitiş saati seçer.
2. API geçmiş tarih (N-5) ve pasiflik (N-6) kontrolü yapar.
3. Aynı konumda aynı saatte başkasının nöbeti var mı bakar (N-4). Varsa kayıt yine yapılır, cevaba `uyari` eklenir, ekranda amber banner çıkar.
4. `INSERT INTO GonulluNobetleri`. Kendi çakışması varsa trigger N-3 işlemi iptal eder, API 409 döner, ekranda kırmızı hata çıkar.

## A-5 Nöbet iptali
Yalnızca sahibi, henüz başlamamış nöbet için `DELETE`. Bakım kayıtlarına dokunmaz (bakım nöbete bağlı değil, B-5).

## A-6 Dashboard (gecikmiş liste)
`vw_GecikmisNoktalar` ve `vw_GecikmisFidanlar` view'larından, orana göre en gecikmiş en üstte olacak şekilde liste çekilir. Gönüllünün o gün nöbeti varsa o konumdakiler öne alınır.

## A-7 Yeni nokta / fidan ekleme
Konum seçilir (yoksa önce konum eklenir), alanlar doldurulur, periyot varsayılan gelir. FK geçersiz konumu engeller.

## A-8 Hesabı pasife alma
AktifMi = 0. Eski nöbet ve bakım kayıtları silinmez.

---

# Sunum demo senaryosu

**Önkoşul:** Seed verisi tarihleri bugüne göre üretir (`DATEADD`). Demo öncesi `calistir` çalıştırılır ve **API yeniden başlatılır** (veritabanı yeniden kurulunca bağlantılar kopar).

| Adım | Uygulamada | SSMS'te gösterilen | Kanıtlanan |
|---|---|---|---|
| 1 | "Doldurdum"a bas | `BakimKayitlari`'nda yeni satır, `MamaNoktalari.SonBakimTarihi` değişti | FK, trigger B-6 |
| 2 | Aynı noktaya hemen tekrar bas | Uyarı çıkar, onaylayınca ikinci kayıt oluşur | Kural B-7 (API) |
| 3 | Çakışan nöbet girmeyi dene | Hata mesajı, tabloda yeni satır yok | Trigger N-3 |
| 4 | Aynı konuma başka gönüllü adına çakışmayan saatte nöbet ekle | Amber uyarı, kayıt eklenir | Kural N-4 |
| 5 | Dashboard'u aç | `SELECT * FROM vw_GecikmisNoktalar` | View, JOIN |
| 6 | (SSMS veya Postman) kategorisi uyumsuz bakım ekle | THROW 50002 mesajı | Trigger B-2, CHECK B-1 |
| 7 | Bir bakım kaydını sil | Noktanın SonBakimTarihi bir önceki kayda döner | Trigger B-6 (DELETE) |

Adım 6 arayüzden gösterilemez, çünkü arayüz yanlış seçime izin vermiyor. Bunu açıkça söyleyip veritabanının arayüzden bağımsız korunduğunu vurgularız.
