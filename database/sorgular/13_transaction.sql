-- 13_transaction.sql (sahip: C)  TASLAK: SSMS'te çalıştırıp doğrulayın.
-- İki işlemin ya ikisi birden ya hiçbiri gerçekleşmesi: bakım kaydı + nokta notu.
USE EkoAgDB;
GO

BEGIN TRY
    BEGIN TRANSACTION;

    INSERT INTO BakimKayitlari (GonulluID, BakimTurID, NoktaID, FidanID, IslemTarihi, Aciklama)
    VALUES (1, 1, 3, NULL, SYSDATETIME(), N'Transaction denemesi');

    -- Bilinçli hata denemesi için aşağıyı açın: ikinci ekleme CHECK'e takılır, ilki de geri alınır.
    -- INSERT INTO BakimKayitlari (GonulluID, BakimTurID, NoktaID, FidanID, IslemTarihi)
    -- VALUES (1, 1, 3, 1, SYSDATETIME());   -- hem nokta hem fidan: B-1 ihlali

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
GO
