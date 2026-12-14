using System.Data;
using Dapper;
using EkoAg.Api.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;

namespace EkoAg.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class NoktalarController : ControllerBase
{
    private static readonly string[] GecerliKapTurleri = ["Mama Kabı", "Su Kabı", "İkili İstasyon"];
    private readonly IDbConnection _db;

    public NoktalarController(IDbConnection db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> Listele(
        [FromQuery] int? konumId,
        [FromQuery] string? kapTuru,
        [FromQuery] bool sadeceAktif = true)
    {
        const string sql = @"
            SELECT m.NoktaID, m.KonumID, m.NoktaAdi, m.KapTuru,
                   m.SonBakimTarihi, m.BakimPeriyoduSaat, m.AktifMi,
                   k.Ilce, k.Mahalle, k.BolgeAdi, k.AcikTarif,
                   v.GecenSaat, v.Oran, v.Durum
            FROM MamaNoktalari m
            INNER JOIN Konumlar k ON k.KonumID = m.KonumID
            LEFT JOIN vw_GecikmisNoktalar v ON v.NoktaID = m.NoktaID
            WHERE (@SadeceAktif = 0 OR m.AktifMi = 1)
              AND (@KonumID IS NULL OR m.KonumID = @KonumID)
              AND (@KapTuru IS NULL OR m.KapTuru = @KapTuru)
            ORDER BY CASE WHEN m.SonBakimTarihi IS NULL THEN 1 ELSE 0 END DESC,
                     ISNULL(v.Oran, -1) DESC,
                     m.NoktaID DESC";

        var liste = await _db.QueryAsync(sql, new
        {
            SadeceAktif = sadeceAktif ? 1 : 0,
            KonumID = konumId,
            KapTuru = kapTuru
        });

        return Ok(liste);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Getir(int id)
    {
        const string sql = @"
            SELECT m.NoktaID, m.KonumID, m.NoktaAdi, m.KapTuru,
                   m.SonBakimTarihi, m.BakimPeriyoduSaat, m.AktifMi,
                   k.Ilce, k.Mahalle, k.BolgeAdi, k.AcikTarif,
                   v.GecenSaat, v.Oran, v.Durum
            FROM MamaNoktalari m
            INNER JOIN Konumlar k ON k.KonumID = m.KonumID
            LEFT JOIN vw_GecikmisNoktalar v ON v.NoktaID = m.NoktaID
            WHERE m.NoktaID = @NoktaID";

        var nokta = await _db.QueryFirstOrDefaultAsync(sql, new { NoktaID = id });
        if (nokta is null) return NotFound(new { mesaj = "Mama noktası bulunamadı." });
        return Ok(nokta);
    }

    // 04-iliski-haritasi.md: GET /api/noktalar/{id}/gecmis
    [HttpGet("{id:int}/gecmis")]
    public async Task<IActionResult> Gecmis(int id)
    {
        const string sql = @"
            SELECT b.KayitID, b.GonulluID, b.BakimTurID, b.NoktaID, b.FidanID,
                   b.IslemTarihi, b.Aciklama,
                   CONCAT(g.Ad, N' ', g.Soyad) AS GonulluAdSoyad,
                   bt.TurAdi, bt.Kategori,
                   m.NoktaAdi AS HedefAdi
            FROM BakimKayitlari b
            INNER JOIN Gonulluler g ON g.GonulluID = b.GonulluID
            INNER JOIN BakimTurleri bt ON bt.BakimTurID = b.BakimTurID
            INNER JOIN MamaNoktalari m ON m.NoktaID = b.NoktaID
            WHERE b.NoktaID = @NoktaID
            ORDER BY b.IslemTarihi DESC";

        var liste = await _db.QueryAsync(sql, new { NoktaID = id });
        return Ok(liste);
    }

    [Authorize]
    [HttpPost]
    public async Task<IActionResult> Ekle([FromBody] MamaNoktasiOlusturDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.NoktaAdi))
            return BadRequest(new { mesaj = "Nokta adı zorunludur." });

        // M-1: KapTuru doğrulaması
        if (!GecerliKapTurleri.Contains(dto.KapTuru))
            return BadRequest(new { mesaj = "Kap türü yalnızca Mama Kabı, Su Kabı veya İkili İstasyon olabilir." });

        // M-2: BakimPeriyoduSaat > 0
        if (dto.BakimPeriyoduSaat <= 0)
            return BadRequest(new { mesaj = "Bakım periyodu 0'dan büyük olmalıdır." });

        const string insertSql = @"
            INSERT INTO MamaNoktalari (KonumID, NoktaAdi, KapTuru, BakimPeriyoduSaat)
            VALUES (@KonumID, @NoktaAdi, @KapTuru, @BakimPeriyoduSaat);
            SELECT CAST(SCOPE_IDENTITY() AS INT);";

        try
        {
            var id = await _db.ExecuteScalarAsync<int>(insertSql, new
            {
                dto.KonumID,
                NoktaAdi = dto.NoktaAdi.Trim(),
                dto.KapTuru,
                dto.BakimPeriyoduSaat
            });

            var olusan = await _db.QueryFirstAsync(@"
                SELECT m.NoktaID, m.KonumID, m.NoktaAdi, m.KapTuru,
                       m.SonBakimTarihi, m.BakimPeriyoduSaat, m.AktifMi,
                       k.Ilce, k.Mahalle, k.BolgeAdi, k.AcikTarif
                FROM MamaNoktalari m
                INNER JOIN Konumlar k ON k.KonumID = m.KonumID
                WHERE m.NoktaID = @NoktaID",
                new { NoktaID = id });

            return CreatedAtAction(nameof(Getir), new { id }, olusan);
        }
        catch (SqlException ex) when (ex.Number == 547)
        {
            return BadRequest(new { mesaj = "Geçersiz konum seçimi." });
        }
        catch (SqlException ex) when (ex.Number is 2627 or 2601)
        {
            // UQ_MamaNoktalari_Konum_NoktaAdi: aynı konumda aynı ad tekrar edemez.
            return Conflict(new { mesaj = "Bu konumda aynı isimde bir mama noktası zaten kayıtlı." });
        }
        catch (SqlException ex) when (ex.Number >= 50000)
        {
            return Conflict(new { mesaj = ex.Message });
        }
    }

    // M-3: Fiziksel silme yerine AktifMi = 0 (pasife alma)
    [Authorize]
    [HttpPatch("{id:int}/pasif")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> PasifeAl(int id)
    {
        var etkilenen = await _db.ExecuteAsync(
            "UPDATE MamaNoktalari SET AktifMi = 0 WHERE NoktaID = @NoktaID",
            new { NoktaID = id });

        if (etkilenen == 0)
            return NotFound(new { mesaj = "Mama noktası bulunamadı." });

        return Ok(new { mesaj = "Mama noktası pasife alındı." });
    }
}
