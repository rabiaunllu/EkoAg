-- 01_tablolar.sql
-- Ara Rapor 1 ve 2'deki 7 tablo (3NF). Bu dosya ara rapordaki şemadır, v2 değişiklikleri 02'de.
-- Sıra önemli: önce bağımsız tablolar, sonra FK ile bağlananlar.

USE EkoAgDB;
GO

CREATE TABLE Gonulluler (
    GonulluID   INT IDENTITY(1,1) CONSTRAINT PK_Gonulluler PRIMARY KEY,
    Ad          NVARCHAR(50)  NOT NULL,
    Soyad       NVARCHAR(50)  NOT NULL,
    Telefon     NVARCHAR(20)  NOT NULL CONSTRAINT UQ_Gonulluler_Telefon UNIQUE,
    Eposta      NVARCHAR(100) NOT NULL CONSTRAINT UQ_Gonulluler_Eposta UNIQUE,
    KayitTarihi DATE          NOT NULL CONSTRAINT DF_Gonulluler_KayitTarihi DEFAULT GETDATE()
);
GO

CREATE TABLE Konumlar (
    KonumID   INT IDENTITY(1,1) CONSTRAINT PK_Konumlar PRIMARY KEY,
    Ilce      NVARCHAR(50)  NOT NULL,
    Mahalle   NVARCHAR(50)  NOT NULL,
    BolgeAdi  NVARCHAR(100) NOT NULL,
    AcikTarif NVARCHAR(MAX) NULL
);
GO

CREATE TABLE BakimTurleri (
    BakimTurID INT IDENTITY(1,1) CONSTRAINT PK_BakimTurleri PRIMARY KEY,
    Kategori   NVARCHAR(20)  NOT NULL CONSTRAINT CK_BakimTurleri_Kategori CHECK (Kategori IN (N'Mama-Su', N'Fidan')),
    TurAdi     NVARCHAR(100) NOT NULL CONSTRAINT UQ_BakimTurleri_TurAdi UNIQUE
);
GO

CREATE TABLE MamaNoktalari (
    NoktaID        INT IDENTITY(1,1) CONSTRAINT PK_MamaNoktalari PRIMARY KEY,
    KonumID        INT           NOT NULL CONSTRAINT FK_MamaNoktalari_Konumlar REFERENCES Konumlar(KonumID),
    NoktaAdi       NVARCHAR(100) NOT NULL,
    KapTuru        NVARCHAR(50)  NOT NULL CONSTRAINT CK_MamaNoktalari_KapTuru CHECK (KapTuru IN (N'Mama Kabı', N'Su Kabı', N'İkili İstasyon')),
    SonBakimTarihi DATETIME2     NULL
);
GO

CREATE TABLE Fidanlar (
    FidanID        INT IDENTITY(1,1) CONSTRAINT PK_Fidanlar PRIMARY KEY,
    KonumID        INT          NOT NULL CONSTRAINT FK_Fidanlar_Konumlar REFERENCES Konumlar(KonumID),
    FidanKodu      NVARCHAR(30) NOT NULL CONSTRAINT UQ_Fidanlar_FidanKodu UNIQUE,
    AgacTuru       NVARCHAR(50) NOT NULL,
    DikimTarihi    DATE         NOT NULL,
    SonBakimTarihi DATETIME2    NULL
);
GO

CREATE TABLE GonulluNobetleri (
    NobetID       INT IDENTITY(1,1) CONSTRAINT PK_GonulluNobetleri PRIMARY KEY,
    GonulluID     INT  NOT NULL CONSTRAINT FK_Nobet_Gonulluler REFERENCES Gonulluler(GonulluID),
    KonumID       INT  NOT NULL CONSTRAINT FK_Nobet_Konumlar   REFERENCES Konumlar(KonumID),
    NobetTarihi   DATE NOT NULL,
    BaslangicSaati TIME NOT NULL,
    BitisSaati    TIME NOT NULL,
    CONSTRAINT UQ_Nobet_Gonullu_Tarih_Saat UNIQUE (GonulluID, NobetTarihi, BaslangicSaati),
    CONSTRAINT CK_Nobet_Saat CHECK (BitisSaati > BaslangicSaati)
);
GO

CREATE TABLE BakimKayitlari (
    KayitID     INT IDENTITY(1,1) CONSTRAINT PK_BakimKayitlari PRIMARY KEY,
    GonulluID   INT NOT NULL CONSTRAINT FK_Bakim_Gonulluler   REFERENCES Gonulluler(GonulluID),
    BakimTurID  INT NOT NULL CONSTRAINT FK_Bakim_BakimTurleri REFERENCES BakimTurleri(BakimTurID),
    NoktaID     INT NULL     CONSTRAINT FK_Bakim_MamaNoktalari REFERENCES MamaNoktalari(NoktaID),
    FidanID     INT NULL     CONSTRAINT FK_Bakim_Fidanlar      REFERENCES Fidanlar(FidanID),
    IslemTarihi DATETIME2 NOT NULL,
    Aciklama    NVARCHAR(MAX) NULL,
    -- B-1: hedef tam olarak biri olmalı
    CONSTRAINT CK_BakimKayitlari_Hedef CHECK (
        (NoktaID IS NOT NULL AND FidanID IS NULL) OR
        (NoktaID IS NULL AND FidanID IS NOT NULL)
    )
);
GO
