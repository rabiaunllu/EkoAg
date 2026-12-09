-- 14_inner_join.sql  TASLAK: SSMS'te çalıştırıp doğrulayın.
USE EkoAgDB;
GO

-- Yarınki nöbetler: gönüllü adı ve konum bilgisiyle
SELECT g.Ad, g.Soyad, k.BolgeAdi, n.NobetTarihi, n.BaslangicSaati, n.BitisSaati
FROM GonulluNobetleri n
JOIN Gonulluler g ON g.GonulluID = n.GonulluID
JOIN Konumlar   k ON k.KonumID   = n.KonumID
WHERE n.NobetTarihi = CAST(DATEADD(DAY, 1, SYSDATETIME()) AS DATE)
ORDER BY n.BaslangicSaati;

-- Bir noktanın bakım geçmişi
SELECT b.IslemTarihi, g.Ad, g.Soyad, t.TurAdi, b.Aciklama
FROM BakimKayitlari b
JOIN Gonulluler   g ON g.GonulluID  = b.GonulluID
JOIN BakimTurleri t ON t.BakimTurID = b.BakimTurID
WHERE b.NoktaID = 1
ORDER BY b.IslemTarihi DESC;
GO
