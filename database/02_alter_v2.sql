-- 02_alter_v2.sql
-- Ara rapordaki iki ALTER (1.9 ve 1.10) + v2 eklemeleri. Gerekçeler docs/01-is-kurallari.md içinde.
-- Her ALTER'dan sonra GO var: yeni sütunu aynı batch içinde kullanamayız.

USE EkoAgDB;
GO

-- Ara rapor 1.9: aktif/pasif gönüllü (G-3)
ALTER TABLE Gonulluler
    ADD AktifMi BIT NOT NULL CONSTRAINT DF_Gonulluler_AktifMi DEFAULT 1;
GO

-- Ara rapor 1.10: dikim tarihi gelecekte olamaz (F-2)
ALTER TABLE Fidanlar
    ADD CONSTRAINT CK_Fidanlar_DikimTarihi CHECK (DikimTarihi <= CAST(GETDATE() AS DATE));
GO

-- v2: giriş için şifre hash'i (G-2). Seed sonrası NOT NULL yapılabilir.
ALTER TABLE Gonulluler
    ADD SifreHash NVARCHAR(255) NULL;
GO

-- v2: harita için koordinat (isteğe bağlı)
ALTER TABLE Konumlar ADD Enlem  DECIMAL(9,6) NULL CONSTRAINT CK_Konumlar_Enlem  CHECK (Enlem  BETWEEN -90  AND 90);
ALTER TABLE Konumlar ADD Boylam DECIMAL(9,6) NULL CONSTRAINT CK_Konumlar_Boylam CHECK (Boylam BETWEEN -180 AND 180);
GO

-- v2: mama noktası periyodu ve aktiflik (M-2, M-3)
ALTER TABLE MamaNoktalari
    ADD BakimPeriyoduSaat INT NOT NULL
            CONSTRAINT DF_MamaNoktalari_Periyot DEFAULT 24
            CONSTRAINT CK_MamaNoktalari_Periyot CHECK (BakimPeriyoduSaat > 0);
ALTER TABLE MamaNoktalari
    ADD AktifMi BIT NOT NULL CONSTRAINT DF_MamaNoktalari_AktifMi DEFAULT 1;
GO

-- v2: fidan sulama periyodu ve durum (F-3, F-4)
ALTER TABLE Fidanlar
    ADD SulamaPeriyoduGun INT NOT NULL
            CONSTRAINT DF_Fidanlar_Periyot DEFAULT 3
            CONSTRAINT CK_Fidanlar_Periyot CHECK (SulamaPeriyoduGun > 0);
ALTER TABLE Fidanlar
    ADD Durum NVARCHAR(20) NOT NULL
            CONSTRAINT DF_Fidanlar_Durum DEFAULT N'Canlı'
            CONSTRAINT CK_Fidanlar_Durum CHECK (Durum IN (N'Canlı', N'Kurudu', N'Söküldü'));
GO

-- v2: bakım kaydı zamanı (B-4)
ALTER TABLE BakimKayitlari
    ADD CONSTRAINT DF_BakimKayitlari_IslemTarihi DEFAULT SYSDATETIME() FOR IslemTarihi;
ALTER TABLE BakimKayitlari
    ADD CONSTRAINT CK_BakimKayitlari_IslemTarihi CHECK (IslemTarihi <= SYSDATETIME());
GO

-- v2: sık kullanılan sorgular için index
CREATE INDEX IX_Bakim_Nokta_Tarih ON BakimKayitlari (NoktaID, IslemTarihi DESC);
CREATE INDEX IX_Bakim_Fidan_Tarih ON BakimKayitlari (FidanID, IslemTarihi DESC);
CREATE INDEX IX_Nobet_Konum_Tarih ON GonulluNobetleri (KonumID, NobetTarihi);
GO
