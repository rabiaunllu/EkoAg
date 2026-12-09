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
-- TODO: pasif gönüllüye (Gonulluler.AktifMi = 0) nöbet yazılamaz, THROW 50004.
GO

-- B-6 (sahip: C) -----------------------------------------------------------
-- TODO: trg_Bakim_SonTarih ON BakimKayitlari AFTER INSERT, UPDATE, DELETE
--   Etkilenen NoktaID ve FidanID'leri (inserted + deleted birleşimi) bul,
--   her biri için SonBakimTarihi = MAX(IslemTarihi), kayıt kalmadıysa NULL.
GO

-- B-2, M-3, F-4 (sahip: C) -------------------------------------------------
-- TODO: trg_Bakim_Uyum ON BakimKayitlari AFTER INSERT, UPDATE
--   - BakimTurleri.Kategori hedefle uyumlu mu? (Mama-Su -> NoktaID, Fidan -> FidanID)  THROW 50002
--   - Nokta pasif mi (AktifMi = 0) ya da fidan Canlı değil mi?                          THROW 50003
GO
