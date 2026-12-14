USE EkoAgDB;
GO

ALTER TABLE MamaNoktalari
ADD CONSTRAINT UQ_MamaNoktalari_Konum_NoktaAdi UNIQUE (KonumID, NoktaAdi);
GO