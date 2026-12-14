-- 06_seed.sql
-- Örnek veri. Tarihler bugüne göre dinamik üretilir, demo her zaman geçerli kalır.
-- Kimlikler IDENTITY ile 1'den başladığı için aşağıdaki ID'ler 00 -> 06 sırayla kurulduğunda doğrudur.
-- Gerçek kişi bilgisi yok: telefon ve e-postalar örnek.
-- Not: Bakım kayıtları eklenirken B-6 trigger'ı (trg_Bakim_SonTarih) SonBakimTarihi sütununu otomatik günceller.

USE EkoAgDB;
GO

-- 1. Gönüllüler (8 gönüllü: 7 aktif, 1 pasif)
-- Demo giriş şifresi (tüm örnek hesaplar için): EkoAg123!
INSERT INTO Gonulluler (Ad, Soyad, Telefon, Eposta, AktifMi, SifreHash) VALUES
 (N'Rabiya', N'Ünlü',     N'0500 000 00 01', N'rabiya@example.com', 1, N'$2a$11$XlA9WRSEgNBPZkgCNX39xeM68TPljI42I01MbVso2lHES9HFZDB2q'),
 (N'Eymen',  N'Dönmez',   N'0500 000 00 02', N'eymen@example.com',  1, N'$2a$11$XlA9WRSEgNBPZkgCNX39xeM68TPljI42I01MbVso2lHES9HFZDB2q'),
 (N'Elif',   N'Kıdıl',    N'0500 000 00 03', N'elif@example.com',   1, N'$2a$11$XlA9WRSEgNBPZkgCNX39xeM68TPljI42I01MbVso2lHES9HFZDB2q'),
 (N'Ayşe',   N'Demir',    N'0500 000 00 04', N'ayse@example.com',   1, N'$2a$11$XlA9WRSEgNBPZkgCNX39xeM68TPljI42I01MbVso2lHES9HFZDB2q'),
 (N'Mehmet', N'Kaya',     N'0500 000 00 05', N'mehmet@example.com', 1, N'$2a$11$XlA9WRSEgNBPZkgCNX39xeM68TPljI42I01MbVso2lHES9HFZDB2q'),
 (N'Zeynep', N'Yılmaz',   N'0500 000 00 06', N'zeynep@example.com', 1, N'$2a$11$XlA9WRSEgNBPZkgCNX39xeM68TPljI42I01MbVso2lHES9HFZDB2q'),
 (N'Kerem',  N'Aydın',    N'0500 000 00 07', N'kerem@example.com',  1, N'$2a$11$XlA9WRSEgNBPZkgCNX39xeM68TPljI42I01MbVso2lHES9HFZDB2q'),
 (N'Burak',  N'Şahin',    N'0500 000 00 08', N'burak@example.com',  0, N'$2a$11$XlA9WRSEgNBPZkgCNX39xeM68TPljI42I01MbVso2lHES9HFZDB2q'); -- Pasif gönüllü (G-3, N-6 testi)

-- 2. Konumlar (8 konum: 6 mahalle/park/sokak + 2 kampüs)
INSERT INTO Konumlar (Ilce, Mahalle, BolgeAdi, AcikTarif) VALUES
 (N'Kadıköy',  N'Caferağa Mah.',      N'Moda Sahili Parkı Girişi',                         N'Moda iskelesine inen yürüyüş yolu başındaki çim alan'),
 (N'Kadıköy',  N'Göztepe Mah.',       N'Özgürlük Parkı Doğu Kapısı',                       N'Selamiçeşme yönündeki giriş kapısı yanı, yürüyüş parkuru kenarı'),
 (N'Üsküdar',  N'Kuzguncuk Mah.',     N'İcadiye Caddesi Bostan Yanı',                      N'Kuzguncuk Bostanı girişindeki çeşme karşısı'),
 (N'Beşiktaş', N'Abbasağa Mah.',      N'Abbasağa Parkı Üst Giriş',                         N'Çocuk parkı üst tarafındaki çınar ağaçlarının altı'),
 (N'Maltepe',  N'Başıbüyük Mah.',     N'Başıbüyük Mahalle Parkı ve Çeşme Önü',             N'Mahalle muhtarlığı yanındaki park içi dinlenme alanı'),
 (N'Kartal',   N'Soğanlık Yeni Mah.', N'Atatürk Caddesi Kedi Evi Sokağı',                  N'Belediye ek hizmet binası arka sokağındaki kedi evi yanı'),
 (N'Maltepe',  N'Küçükyalı',          N'Marmara RTE Külliyesi Teknoloji Fakültesi Önü',    N'Teknoloji Fakültesi girişindeki yeşil alan'),
 (N'Kadıköy',  N'Göztepe Mah.',       N'Marmara Göztepe Kampüsü Ana Giriş',                N'Ana kapı solundaki ağaçlık alan');

-- 3. Bakım Türleri (Sabit referans tablosu - B-9)
INSERT INTO BakimTurleri (Kategori, TurAdi) VALUES
 (N'Mama-Su', N'Mama Ekleme'),
 (N'Mama-Su', N'Su Yenileme'),
 (N'Mama-Su', N'Kap Temizliği'),
 (N'Fidan',   N'Fidan Sulama'),
 (N'Fidan',   N'Fidan Budama'),
 (N'Fidan',   N'Destek Kazığı Kontrolü');

-- 4. Mama Noktaları (12 nokta: 4 Güncel, 2 Yaklaşıyor, 3 Gecikmiş, 2 Hiç bakım yok, 1 Pasif)
INSERT INTO MamaNoktalari (KonumID, NoktaAdi, KapTuru, BakimPeriyoduSaat, AktifMi) VALUES
 (1, N'Moda Sahil İskele Yanı İstasyonu',     N'İkili İstasyon', 24, 1), -- 1: Güncel (2 saat önce)
 (2, N'Özgürlük Parkı Doğu Su Noktası',       N'Su Kabı',        24, 1), -- 2: Güncel (4 saat önce)
 (3, N'Kuzguncuk Bostan Mama Kabı',           N'Mama Kabı',      24, 1), -- 3: Güncel (6 saat önce)
 (7, N'Teknoloji Fak. Önü İkili İstasyon',    N'İkili İstasyon', 24, 1), -- 4: Güncel (8 saat önce)
 (4, N'Abbasağa Üst Giriş Mama Noktası',      N'Mama Kabı',      24, 1), -- 5: Yaklaşıyor (20 saat önce, 20/24=0.83)
 (5, N'Başıbüyük Çeşme Önü Su Kabı',          N'Su Kabı',        12, 1), -- 6: Yaklaşıyor (10 saat önce, 10/12=0.83)
 (6, N'Kedi Evi Sokağı İkili İstasyon',       N'İkili İstasyon', 24, 1), -- 7: Gecikmiş (30 saat önce)
 (1, N'Moda Çay Bahçesi Altı Mama Kabı',      N'Mama Kabı',      24, 1), -- 8: Gecikmiş (40 saat önce)
 (8, N'Göztepe Ana Giriş Su İstasyonu',       N'Su Kabı',        24, 1), -- 9: Gecikmiş (52 saat önce)
 (3, N'İcadiye Sokak Köşesi İkili İstasyon',  N'İkili İstasyon', 24, 1), -- 10: Hiç bakım yok (NULL)
 (5, N'Başıbüyük Park İçi Mama Kabı',         N'Mama Kabı',      24, 1), -- 11: Hiç bakım yok (NULL)
 (4, N'Abbasağa Eski Kulübe Noktası',         N'Mama Kabı',      24, 0); -- 12: Pasif nokta (M-3 testi)

-- 5. Fidanlar (10 fidan: 8 Canlı [güncel + gecikmiş], 1 Kurudu, 1 Söküldü)
INSERT INTO Fidanlar (KonumID, FidanKodu, AgacTuru, DikimTarihi, SulamaPeriyoduGun, Durum) VALUES
 (1, N'FDN-MODA-01', N'Erguvan',    CAST(DATEADD(DAY, -45, SYSDATETIME()) AS DATE), 3, N'Canlı'),   -- 1: Güncel (1 gün önce)
 (2, N'FDN-OZGR-01', N'Çınar',      CAST(DATEADD(DAY, -60, SYSDATETIME()) AS DATE), 4, N'Canlı'),   -- 2: Güncel (1 gün önce)
 (3, N'FDN-KZGN-01', N'Ihlamur',    CAST(DATEADD(DAY, -30, SYSDATETIME()) AS DATE), 3, N'Canlı'),   -- 3: Güncel (12 saat önce)
 (4, N'FDN-ABBS-01', N'Akçaağaç',   CAST(DATEADD(DAY, -25, SYSDATETIME()) AS DATE), 3, N'Canlı'),   -- 4: Güncel (2 gün önce)
 (5, N'FDN-BSBY-01', N'Zeytin',     CAST(DATEADD(DAY, -50, SYSDATETIME()) AS DATE), 3, N'Canlı'),   -- 5: Gecikmiş (5 gün önce)
 (6, N'FDN-KRTL-01', N'Fıstık Çamı',CAST(DATEADD(DAY, -40, SYSDATETIME()) AS DATE), 3, N'Canlı'),   -- 6: Gecikmiş (6 gün önce)
 (7, N'FDN-MRTE-01', N'Erguvan',    CAST(DATEADD(DAY, -20, SYSDATETIME()) AS DATE), 4, N'Canlı'),   -- 7: Gecikmiş (8 gün önce)
 (2, N'FDN-OZGR-02', N'Ihlamur',    CAST(DATEADD(DAY, -7,  SYSDATETIME()) AS DATE), 3, N'Canlı'),   -- 8: Hiç sulanmadı (DikimTarihi 7 gün -> Gecikmiş)
 (6, N'FDN-KRTL-02', N'Zeytin',     CAST(DATEADD(DAY, -90, SYSDATETIME()) AS DATE), 3, N'Kurudu'),  -- 9: Kurudu (F-4 testi)
 (8, N'FDN-GZTP-01', N'Akçaağaç',   CAST(DATEADD(DAY, -80, SYSDATETIME()) AS DATE), 3, N'Söküldü'); -- 10: Söküldü (F-4 testi)

-- 6. Gönüllü Nöbetleri (12 nöbet: bugün ve sonraki günlere yayılmış, N-4 çakışma uyarısı dahil)
INSERT INTO GonulluNobetleri (GonulluID, KonumID, NobetTarihi, BaslangicSaati, BitisSaati) VALUES
 (1, 1, CAST(DATEADD(DAY, 0, SYSDATETIME()) AS DATE), '09:00', '11:00'), -- Bugün Konum 1 (N-4: Gönüllü 2 ile aynı konum/saat)
 (2, 1, CAST(DATEADD(DAY, 0, SYSDATETIME()) AS DATE), '10:00', '12:00'), -- Bugün Konum 1
 (3, 3, CAST(DATEADD(DAY, 0, SYSDATETIME()) AS DATE), '13:00', '15:00'), -- Bugün Konum 3
 (4, 6, CAST(DATEADD(DAY, 0, SYSDATETIME()) AS DATE), '16:00', '18:00'), -- Bugün Konum 6
 (3, 2, CAST(DATEADD(DAY, 1, SYSDATETIME()) AS DATE), '14:00', '16:00'), -- Yarın Konum 2 (N-4: Gönüllü 4 ile aynı konum/saat)
 (4, 2, CAST(DATEADD(DAY, 1, SYSDATETIME()) AS DATE), '15:00', '17:00'), -- Yarın Konum 2
 (5, 4, CAST(DATEADD(DAY, 1, SYSDATETIME()) AS DATE), '09:30', '11:30'), -- Yarın Konum 4
 (6, 5, CAST(DATEADD(DAY, 2, SYSDATETIME()) AS DATE), '10:00', '12:00'), -- 2 gün sonra Konum 5
 (7, 7, CAST(DATEADD(DAY, 2, SYSDATETIME()) AS DATE), '13:00', '15:00'), -- 2 gün sonra Konum 7
 (1, 3, CAST(DATEADD(DAY, 3, SYSDATETIME()) AS DATE), '11:00', '13:00'), -- 3 gün sonra Konum 3
 (2, 8, CAST(DATEADD(DAY, 3, SYSDATETIME()) AS DATE), '15:00', '17:00'), -- 3 gün sonra Konum 8
 (6, 1, CAST(DATEADD(DAY, 4, SYSDATETIME()) AS DATE), '09:00', '11:00'); -- 4 gün sonra Konum 1

-- 7. Bakım Kayıtları (24 kayıt: son 24 saat içi + geçmiş kayıtlar, GROUP BY/HAVING raporları için zengin veri)
INSERT INTO BakimKayitlari (GonulluID, BakimTurID, NoktaID, FidanID, IslemTarihi, Aciklama) VALUES
 -- Mama Noktaları (Son 24 saat içi ve geçmiş)
 (1, 1, 1,    NULL, DATEADD(HOUR, -72, SYSDATETIME()), N'İlk dolum yapıldı'),
 (2, 3, 1,    NULL, DATEADD(HOUR, -26, SYSDATETIME()), N'Kaplar yıkandı'),
 (1, 1, 1,    NULL, DATEADD(HOUR, -2,  SYSDATETIME()), N'Kuru mama ve temiz su eklendi'),             -- Nokta 1 -> Güncel (-2h)
 (2, 2, 2,    NULL, DATEADD(HOUR, -48, SYSDATETIME()), N'Su kabı dolduruldu'),
 (3, 2, 2,    NULL, DATEADD(HOUR, -4,  SYSDATETIME()), N'Taze su yenilendi'),                        -- Nokta 2 -> Güncel (-4h)
 (3, 1, 3,    NULL, DATEADD(HOUR, -6,  SYSDATETIME()), N'Bostan girişindeki kap dolduruldu'),         -- Nokta 3 -> Güncel (-6h)
 (4, 1, 4,    NULL, DATEADD(HOUR, -36, SYSDATETIME()), N'Akşam kontrolünde mama eklendi'),
 (5, 3, 4,    NULL, DATEADD(HOUR, -8,  SYSDATETIME()), N'İstasyon temizlendi ve mama konuldu'),      -- Nokta 4 -> Güncel (-8h)
 (5, 1, 5,    NULL, DATEADD(HOUR, -20, SYSDATETIME()), N'Kap yarıdan biraz fazlaydı, tamamlandı'),    -- Nokta 5 -> Yaklaşıyor (-20h)
 (6, 2, 6,    NULL, DATEADD(HOUR, -10, SYSDATETIME()), N'Çeşmeden temiz su dolduruldu'),              -- Nokta 6 -> Yaklaşıyor (-10h / 12h)
 (4, 1, 7,    NULL, DATEADD(HOUR, -30, SYSDATETIME()), N'Kedi evi önü mama ve su tamamlandı'),        -- Nokta 7 -> Gecikmiş (-30h)
 (7, 1, 8,    NULL, DATEADD(HOUR, -40, SYSDATETIME()), N'Çay bahçesi altı mama kabı dolduruldu'),     -- Nokta 8 -> Gecikmiş (-40h)
 (6, 2, 9,    NULL, DATEADD(HOUR, -52, SYSDATETIME()), N'Su kabı yenilendi'),                         -- Nokta 9 -> Gecikmiş (-52h)

 -- Fidanlar (Son 24 saat içi ve geçmiş)
 (1, 4, NULL, 1,    DATEADD(DAY,  -6,  SYSDATETIME()), N'İlk sulama ve dip temizliği'),
 (2, 4, NULL, 1,    DATEADD(HOUR, -20, SYSDATETIME()), N'Toprak nemli, yeterli sulama yapıldı'),      -- Fidan 1 -> Güncel (-20h)
 (3, 4, NULL, 2,    DATEADD(HOUR, -18, SYSDATETIME()), N'Akşam sulaması yapıldı'),                    -- Fidan 2 -> Güncel (-18h)
 (4, 6, NULL, 2,    DATEADD(DAY,  -4,  SYSDATETIME()), N'Destek kazığı bağı sıkılaştırıldı'),
 (5, 4, NULL, 3,    DATEADD(HOUR, -12, SYSDATETIME()), N'Ihlamur fidanı sulandı'),                    -- Fidan 3 -> Güncel (-12h)
 (6, 5, NULL, 3,    DATEADD(DAY,  -5,  SYSDATETIME()), N'Kuru dallar budandı'),
 (7, 4, NULL, 4,    DATEADD(DAY,  -2,  SYSDATETIME()), N'Kök çevresi çapalandı ve sulandı'),          -- Fidan 4 -> Güncel (-2d)
 (1, 4, NULL, 5,    DATEADD(DAY,  -5,  SYSDATETIME()), N'Zeytin fidanı sulandı'),                     -- Fidan 5 -> Gecikmiş (-5d)
 (4, 4, NULL, 6,    DATEADD(DAY,  -6,  SYSDATETIME()), N'Toprak oldukça kuruydu, bol su verildi'),    -- Fidan 6 -> Gecikmiş (-6d)
 (5, 4, NULL, 7,    DATEADD(DAY,  -8,  SYSDATETIME()), N'Erguvan sulandı'),                           -- Fidan 7 -> Gecikmiş (-8d)
 (7, 6, NULL, 7,    DATEADD(DAY,  -12, SYSDATETIME()), N'Destek kazığı kontrol edildi, sağlam');
GO
