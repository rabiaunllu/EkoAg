-- 11_left_join.sql (sahip: B)  TASLAK: SSMS'te çalıştırıp doğrulayın.
USE EkoAgDB;
GO

-- Hiç bakım görmemiş mama noktaları
SELECT n.NoktaID, n.NoktaAdi, k.BolgeAdi
FROM MamaNoktalari n
JOIN Konumlar k ON k.KonumID = n.KonumID
LEFT JOIN BakimKayitlari b ON b.NoktaID = n.NoktaID
WHERE b.KayitID IS NULL;

-- Hiç nöbet tutmamış gönüllüler
SELECT g.GonulluID, g.Ad, g.Soyad
FROM Gonulluler g
LEFT JOIN GonulluNobetleri n ON n.GonulluID = g.GonulluID
WHERE n.NobetID IS NULL;
GO
