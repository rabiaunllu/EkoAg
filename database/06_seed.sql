-- 06_seed.sql
-- Örnek veri. Tarihler bugüne göre üretilir, demo her zaman geçerli kalır.
-- Kimlikler IDENTITY ile 1'den başladığı için aşağıdaki ID'ler 00 -> 06 sırayla kurulduğunda doğrudur.
-- Gerçek kişi bilgisi yok: telefon ve e-postalar örnek.
-- Not: Bakım kayıtları eklenirken B-6 trigger'ı yazılmışsa SonBakimTarihi kendiliğinden dolar.

USE EkoAgDB;
GO

INSERT INTO Gonulluler (Ad, Soyad, Telefon, Eposta) VALUES
 (N'Rabiya', N'Ünlü',   N'0500 000 00 01', N'rabiya@example.com'),
 (N'Eymen',  N'Dönmez', N'0500 000 00 02', N'eymen@example.com'),
 (N'Elif',   N'Kıdıl',  N'0500 000 00 03', N'elif@example.com'),
 (N'Ayşe',   N'Demir',  N'0500 000 00 04', N'ayse@example.com'),
 (N'Mehmet', N'Kaya',   N'0500 000 00 05', N'mehmet@example.com');

INSERT INTO Konumlar (Ilce, Mahalle, BolgeAdi, AcikTarif) VALUES
 (N'Maltepe',  N'Başıbüyük (Marmara RTE Külliyesi)', N'Teknoloji Fakültesi Önü', N'Teknoloji Fakültesi girişindeki yeşil alan'),
 (N'Maltepe',  N'Başıbüyük (Marmara RTE Külliyesi)', N'Orta Bahçe',             N'Ana yemekhane ve kütüphane arasındaki bahçe'),
 (N'Kadıköy',  N'Göztepe (Marmara Kampüsü)',         N'Ana Giriş',              N'Ana kapı solundaki ağaçlık alan');

-- Sabit referans tablosu (B-9). Ara rapordaki 6 türe göre düzenleyin.
INSERT INTO BakimTurleri (Kategori, TurAdi) VALUES
 (N'Mama-Su', N'Mama Ekleme'),
 (N'Mama-Su', N'Su Yenileme'),
 (N'Mama-Su', N'Kap Temizliği'),
 (N'Fidan',   N'Fidan Sulama'),
 (N'Fidan',   N'Fidan Budama'),
 (N'Fidan',   N'Destek Kazığı Kontrolü');

INSERT INTO MamaNoktalari (KonumID, NoktaAdi, KapTuru) VALUES
 (1, N'Orta Bahçe Mama Noktası',     N'Mama Kabı'),
 (1, N'Orta Bahçe Su İstasyonu',     N'Su Kabı'),
 (2, N'Fakülte Önü İkili İstasyon',  N'İkili İstasyon'),
 (3, N'Davutpaşa Giriş İstasyonu',   N'İkili İstasyon');

INSERT INTO Fidanlar (KonumID, FidanKodu, AgacTuru, DikimTarihi) VALUES
 (1, N'FDN-YLDZ-01', N'Erguvan', '2026-03-15'),
 (1, N'FDN-YLDZ-02', N'Çınar',   '2026-03-15'),
 (3, N'FDN-DVT-01',  N'Erguvan', '2026-04-02');

-- Nöbetler: yarın. Gönüllü 1 ve 2 aynı konumda farklı saatlerde çakışıyor (N-4 uyarısı demosu),
-- ama kendi içlerinde çakışma yok (N-3 ihlali değil).
INSERT INTO GonulluNobetleri (GonulluID, KonumID, NobetTarihi, BaslangicSaati, BitisSaati) VALUES
 (1, 1, CAST(DATEADD(DAY, 1, SYSDATETIME()) AS DATE), '09:00', '11:00'),
 (2, 1, CAST(DATEADD(DAY, 1, SYSDATETIME()) AS DATE), '10:00', '12:00'),
 (3, 3, CAST(DATEADD(DAY, 1, SYSDATETIME()) AS DATE), '14:00', '16:00');

-- Bakım kayıtları: farklı durumları göstermek için
--   nokta 1: 30 saat önce  -> Gecikmiş (periyot 24 saat)
--   nokta 2: 2 saat önce   -> Güncel
--   nokta 3 ve 4: hiç bakım -> Hiç bakım yok
--   fidan 1: 5 gün önce    -> Gecikmiş (periyot 3 gün)
--   fidan 2: 1 gün önce    -> Güncel
--   fidan 3: hiç sulanmadı -> dikim tarihi referans
INSERT INTO BakimKayitlari (GonulluID, BakimTurID, NoktaID, FidanID, IslemTarihi, Aciklama) VALUES
 (1, 1, 1,    NULL, DATEADD(HOUR, -30, SYSDATETIME()), N'Kap yarıya kadar doldu'),
 (2, 2, 2,    NULL, DATEADD(HOUR, -2,  SYSDATETIME()), NULL),
 (3, 4, NULL, 1,    DATEADD(DAY,  -5,  SYSDATETIME()), N'Toprak kuruydu'),
 (3, 4, NULL, 2,    DATEADD(DAY,  -1,  SYSDATETIME()), NULL);
GO
