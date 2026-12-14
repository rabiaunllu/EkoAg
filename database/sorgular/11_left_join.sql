-- 11_left_join.sql (sahip: B)
-- Final eşleştirmesi: LEFT JOIN ile hiç bakım görmemiş aktif mama noktalarını listeler.
USE EkoAgDB;
GO

-- Hiç bakım görmemiş aktif mama noktaları
SELECT
    n.NoktaID,
    n.NoktaAdi,
    n.KapTuru,
    k.Ilce,
    k.Mahalle,
    k.BolgeAdi
FROM MamaNoktalari n
INNER JOIN Konumlar k ON k.KonumID = n.KonumID
LEFT JOIN BakimKayitlari b ON b.NoktaID = n.NoktaID
WHERE n.AktifMi = 1
  AND b.KayitID IS NULL
ORDER BY n.NoktaID;

-- Hiç nöbet tutmamış aktif gönüllüler
SELECT
    g.GonulluID,
    g.Ad,
    g.Soyad
FROM Gonulluler g
LEFT JOIN GonulluNobetleri n ON n.GonulluID = g.GonulluID
WHERE g.AktifMi = 1
  AND n.NobetID IS NULL
ORDER BY g.GonulluID;
GO
