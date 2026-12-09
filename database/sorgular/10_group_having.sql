-- 10_group_having.sql (sahip: A)  TASLAK: SSMS'te çalıştırıp doğrulayın.
USE EkoAgDB;
GO

-- Gönüllü başına bakım sayısı, en az 2 bakım yapanlar
SELECT g.GonulluID, g.Ad, g.Soyad, COUNT(*) AS BakimSayisi
FROM Gonulluler g
JOIN BakimKayitlari b ON b.GonulluID = g.GonulluID
GROUP BY g.GonulluID, g.Ad, g.Soyad
HAVING COUNT(*) >= 2
ORDER BY BakimSayisi DESC;

-- İlçe başına mama noktası sayısı
SELECT k.Ilce, COUNT(*) AS NoktaSayisi
FROM MamaNoktalari n
JOIN Konumlar k ON k.KonumID = n.KonumID
GROUP BY k.Ilce;
GO
