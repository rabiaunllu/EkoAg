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

-- (sahip: A) TODO: vw_BugunNobetler
--   GonulluNobetleri JOIN Gonulluler JOIN Konumlar, NobetTarihi = bugün.
GO
