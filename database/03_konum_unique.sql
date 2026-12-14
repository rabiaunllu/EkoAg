USE EkoAgDB;
GO

ALTER TABLE Konumlar
ADD CONSTRAINT UQ_Konumlar_Ilce_Mahalle_Bolge UNIQUE (Ilce, Mahalle, BolgeAdi);
GO