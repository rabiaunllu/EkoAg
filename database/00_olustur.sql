-- 00_olustur.sql
-- Veritabanını sıfırdan kurar. Tekrar çalıştırılabilir.
-- UYARI: Mevcut EkoAgDB silinir ve açık bağlantılar kesilir. Sonra API'yi yeniden başlatın.

USE master;
GO

IF DB_ID('EkoAgDB') IS NOT NULL
BEGIN
    ALTER DATABASE EkoAgDB SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE EkoAgDB;
END
GO

CREATE DATABASE EkoAgDB;
GO
