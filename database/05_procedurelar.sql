-- 05_procedurelar.sql

USE EkoAgDB;
GO

-- (sahip: C) sp_BakimKaydiEkle
CREATE PROCEDURE sp_BakimKaydiEkle
    @GonulluID  INT,
    @BakimTurID INT,
    @NoktaID    INT = NULL,
    @FidanID    INT = NULL,
    @Aciklama   NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;

        INSERT INTO BakimKayitlari (GonulluID, BakimTurID, NoktaID, FidanID, Aciklama)
        VALUES (@GonulluID, @BakimTurID, @NoktaID, @FidanID, @Aciklama);

        SELECT CAST(SCOPE_IDENTITY() AS INT) AS KayitID;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO
