-- 13_transaction.sql (sahip: C)  TASLAK: SSMS'te çalıştırıp doğrulayın.
-- İki bakım kaydının ya ikisi birden ya hiçbiri gerçekleşmesi.
USE EkoAgDB;
GO

BEGIN TRY
    BEGIN TRANSACTION;

    INSERT INTO BakimKayitlari (GonulluID, BakimTurID, NoktaID, FidanID, IslemTarihi, Aciklama)
    VALUES (1, 1, 3, NULL, SYSDATETIME(), N'Transaction denemesi');

    INSERT INTO BakimKayitlari (GonulluID, BakimTurID, NoktaID, FidanID, IslemTarihi, Aciklama)
    VALUES (1, 4, NULL, 3, SYSDATETIME(), N'Transaction denemesi - fidan');

    -- Bütün transaction'ın geri alınmasını görmek için aşağıdaki hatalı INSERT'i açın.
    -- INSERT INTO BakimKayitlari (GonulluID, BakimTurID, NoktaID, FidanID, IslemTarihi)
    -- VALUES (1, 1, 3, 1, SYSDATETIME()); -- hem nokta hem fidan: B-1 ihlali

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
GO
