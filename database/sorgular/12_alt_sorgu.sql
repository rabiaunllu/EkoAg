-- 12_alt_sorgu.sql (sahip: C)  TASLAK: SSMS'te çalıştırıp doğrulayın.
USE EkoAgDB;
GO

-- Bakım sayısı, gönüllü başına ortalamanın üzerinde olan gönüllüler
SELECT g.Ad, g.Soyad, COUNT(*) AS BakimSayisi
FROM Gonulluler g
JOIN BakimKayitlari b ON b.GonulluID = g.GonulluID
GROUP BY g.GonulluID, g.Ad, g.Soyad
HAVING COUNT(*) > (
    SELECT AVG(CAST(s.Sayi AS FLOAT))
    FROM (SELECT COUNT(*) AS Sayi FROM BakimKayitlari GROUP BY GonulluID) s
);
GO
