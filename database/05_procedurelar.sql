-- 05_procedurelar.sql

USE EkoAgDB;
GO

-- (sahip: C) TODO: sp_BakimKaydiEkle
--   Parametreler: @GonulluID, @BakimTurID, @NoktaID, @FidanID, @Aciklama
--   BEGIN TRY / BEGIN TRAN: INSERT INTO BakimKayitlari, SCOPE_IDENTITY() döndür, COMMIT.
--   CATCH: IF @@TRANCOUNT > 0 ROLLBACK; THROW;
--   (Trigger hataları THROW ile yukarı çıkar, API 409'a çevirir.)
GO
