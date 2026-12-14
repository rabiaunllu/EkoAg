-- 04_viewlar.sql
-- Durum hesabı docs/01-is-kurallari.md içindeki "Durum hesabı" bölümüne göre.
-- Oran = geçen süre / periyot. < 0.75 Güncel, 0.75-1 Yaklaşıyor, > 1 Gecikmiş.

USE EkoAgDB;
GO

-- (sahip: B) TODO: vw_GecikmisNoktalar
--   MamaNoktalari JOIN Konumlar, sadece AktifMi = 1.
--   SonBakimTarihi NULL ise Durum = N'Hiç bakım yok' (gecikmiş sayılır).
--   Sütunlar: NoktaID, NoktaAdi, KapTuru, BolgeAdi, Mahalle, Ilce, SonBakimTarihi, GecenSaat, Oran, Durum
GO

-- (sahip: C) TODO: vw_GecikmisFidanlar
--   Fidanlar JOIN Konumlar, sadece Durum = N'Canlı'.
--   SonBakimTarihi NULL ise referans DikimTarihi. Periyot = SulamaPeriyoduGun * 24 saat.
GO

-- (sahip: A) vw_BugunNobetler
CREATE VIEW vw_BugunNobetler AS
SELECT
    n.NobetID,
    n.GonulluID,
    g.Ad,
    g.Soyad,
    g.Telefon,
    n.KonumID,
    k.Ilce,
    k.Mahalle,
    k.BolgeAdi,
    n.NobetTarihi,
    n.BaslangicSaati,
    n.BitisSaati
FROM GonulluNobetleri n
INNER JOIN Gonulluler g ON g.GonulluID = n.GonulluID
INNER JOIN Konumlar   k ON k.KonumID   = n.KonumID
WHERE n.NobetTarihi = CAST(SYSDATETIME() AS DATE);
GO