-- 04_viewlar.sql
-- Durum hesabı docs/01-is-kurallari.md içindeki "Durum hesabı" bölümüne göre.
-- Oran = geçen süre / periyot. < 0.75 Güncel, 0.75-1 Yaklaşıyor, > 1 Gecikmiş.

USE EkoAgDB;
GO

-- (sahip: B) vw_GecikmisNoktalar
CREATE VIEW vw_GecikmisNoktalar AS
SELECT
    m.NoktaID,
    m.KonumID,
    m.NoktaAdi,
    m.KapTuru,
    k.BolgeAdi,
    k.Mahalle,
    k.Ilce,
    m.SonBakimTarihi,
    m.BakimPeriyoduSaat,
    CASE
        WHEN m.SonBakimTarihi IS NULL THEN CAST(NULL AS DECIMAL(10, 2))
        ELSE CAST(DATEDIFF(MINUTE, m.SonBakimTarihi, SYSDATETIME()) / 60.0 AS DECIMAL(10, 2))
    END AS GecenSaat,
    CASE
        WHEN m.SonBakimTarihi IS NULL THEN CAST(NULL AS DECIMAL(10, 2))
        ELSE CAST((DATEDIFF(MINUTE, m.SonBakimTarihi, SYSDATETIME()) / 60.0) / m.BakimPeriyoduSaat AS DECIMAL(10, 2))
    END AS Oran,
    CASE
        WHEN m.SonBakimTarihi IS NULL THEN N'Hiç bakım yok'
        WHEN (DATEDIFF(MINUTE, m.SonBakimTarihi, SYSDATETIME()) / 60.0) / m.BakimPeriyoduSaat < 0.75 THEN N'Güncel'
        WHEN (DATEDIFF(MINUTE, m.SonBakimTarihi, SYSDATETIME()) / 60.0) / m.BakimPeriyoduSaat <= 1.0 THEN N'Yaklaşıyor'
        ELSE N'Gecikmiş'
    END AS Durum
FROM MamaNoktalari m
INNER JOIN Konumlar k ON k.KonumID = m.KonumID
WHERE m.AktifMi = 1;
GO

-- (sahip: C) vw_GecikmisFidanlar
CREATE VIEW vw_GecikmisFidanlar AS
SELECT
    f.FidanID,
    f.FidanKodu,
    f.AgacTuru,
    f.DikimTarihi,
    k.KonumID,
    k.BolgeAdi,
    k.Mahalle,
    k.Ilce,
    f.SonBakimTarihi,
    f.SulamaPeriyoduGun,
    CAST(DATEDIFF(MINUTE, COALESCE(f.SonBakimTarihi, CAST(f.DikimTarihi AS DATETIME2)), SYSDATETIME()) / 60.0 AS DECIMAL(10, 2)) AS GecenSaat,
    CAST((DATEDIFF(MINUTE, COALESCE(f.SonBakimTarihi, CAST(f.DikimTarihi AS DATETIME2)), SYSDATETIME()) / 60.0) / (f.SulamaPeriyoduGun * 24.0) AS DECIMAL(10, 2)) AS Oran,
    CASE
        WHEN (DATEDIFF(MINUTE, COALESCE(f.SonBakimTarihi, CAST(f.DikimTarihi AS DATETIME2)), SYSDATETIME()) / 60.0) / (f.SulamaPeriyoduGun * 24.0) < 0.75 THEN N'Güncel'
        WHEN (DATEDIFF(MINUTE, COALESCE(f.SonBakimTarihi, CAST(f.DikimTarihi AS DATETIME2)), SYSDATETIME()) / 60.0) / (f.SulamaPeriyoduGun * 24.0) <= 1.0 THEN N'Yaklaşıyor'
        ELSE N'Gecikmiş'
    END AS Durum
FROM Fidanlar f
INNER JOIN Konumlar k ON k.KonumID = f.KonumID
WHERE f.Durum = N'Canlı';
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