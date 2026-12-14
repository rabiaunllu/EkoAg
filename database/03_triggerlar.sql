-- 03_triggerlar.sql
-- Her trigger kendi batch'inin ilk komutu olmalı (arada GO). Çok satırlı INSERT için de çalışmalı:
-- tek değişkene bağlama, `inserted` tablosu üzerinden küme olarak kontrol et.
-- Hata numaraları: 50001 nöbet çakışması, 50002 kategori-hedef uyumsuzluğu,
--                  50003 pasif/kurumuş hedef, 50004 pasif gönüllü nöbeti.

USE EkoAgDB;
GO

-- N-3 (sahip: A) -----------------------------------------------------------
CREATE TRIGGER trg_Nobet_Cakisma ON GonulluNobetleri
AFTER INSERT, UPDATE AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (
        SELECT 1
        FROM inserted i
        JOIN GonulluNobetleri n
          ON n.GonulluID   = i.GonulluID
         AND n.NobetTarihi = i.NobetTarihi
         AND n.NobetID    <> i.NobetID
         AND i.BaslangicSaati < n.BitisSaati
         AND i.BitisSaati     > n.BaslangicSaati)
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 50001, N'Bu saatlerde çakışan nöbetiniz var.', 1;
    END
END
GO

-- N-6 (sahip: A) -----------------------------------------------------------
CREATE TRIGGER trg_Nobet_PasifGonullu ON GonulluNobetleri
AFTER INSERT, UPDATE AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (
        SELECT 1
        FROM inserted i
        INNER JOIN Gonulluler g ON g.GonulluID = i.GonulluID
        WHERE g.AktifMi = 0
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 50004, N'Pasif gönüllü nöbet alamaz.', 1;
-- TODO: pasif gönüllüye (Gonulluler.AktifMi = 0) nöbet yazılamaz, THROW 50004.
GO

-- B-6 (sahip: C) -----------------------------------------------------------
CREATE TRIGGER trg_Bakim_SonTarih ON BakimKayitlari
AFTER INSERT, UPDATE, DELETE AS
BEGIN
    SET NOCOUNT ON;

    ;WITH EtkilenenNoktalar AS (
        SELECT NoktaID FROM inserted WHERE NoktaID IS NOT NULL
        UNION
        SELECT NoktaID FROM deleted  WHERE NoktaID IS NOT NULL
    )
    UPDATE m
    SET m.SonBakimTarihi = (
        SELECT MAX(b.IslemTarihi)
        FROM BakimKayitlari b
        WHERE b.NoktaID = m.NoktaID
    )
    FROM MamaNoktalari m
    INNER JOIN EtkilenenNoktalar e ON e.NoktaID = m.NoktaID;

    ;WITH EtkilenenFidanlar AS (
        SELECT FidanID FROM inserted WHERE FidanID IS NOT NULL
        UNION
        SELECT FidanID FROM deleted  WHERE FidanID IS NOT NULL
    )
    UPDATE f
    SET f.SonBakimTarihi = (
        SELECT MAX(b.IslemTarihi)
        FROM BakimKayitlari b
        WHERE b.FidanID = f.FidanID
    )
    FROM Fidanlar f
    INNER JOIN EtkilenenFidanlar e ON e.FidanID = f.FidanID;
END
GO

-- B-2, M-3, F-4 (sahip: C) -------------------------------------------------
CREATE TRIGGER trg_Bakim_Uyum ON BakimKayitlari
AFTER INSERT, UPDATE AS
BEGIN
    SET NOCOUNT ON;

    -- B-2: Bakım türü kategorisi hedefle uyumlu olmalı
    IF EXISTS (
        SELECT 1
        FROM inserted i
        INNER JOIN BakimTurleri bt ON bt.BakimTurID = i.BakimTurID
        WHERE (bt.Kategori = N'Mama-Su' AND i.NoktaID IS NULL)
           OR (bt.Kategori = N'Fidan'   AND i.FidanID IS NULL)
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 50002, N'Bu bakım türü bu hedefe uygulanamaz.', 1;
    END

    -- M-3: Pasif noktaya bakım girilemez
    IF EXISTS (
        SELECT 1
        FROM inserted i
        INNER JOIN MamaNoktalari m ON m.NoktaID = i.NoktaID
        WHERE m.AktifMi = 0
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 50003, N'Pasif noktaya bakım girilemez.', 1;
    END

    -- F-4: Kurumuş veya sökülmüş fidana bakım girilemez
    IF EXISTS (
        SELECT 1
        FROM inserted i
        INNER JOIN Fidanlar f ON f.FidanID = i.FidanID
        WHERE f.Durum <> N'Canlı'
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 50003, N'Canlı olmayan fidana bakım girilemez.', 1;
    END
END
GO
