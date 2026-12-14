using System.Data;
using Dapper;
using EkoAg.Api.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;

namespace EkoAg.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class KonumlarController : ControllerBase
{
    private readonly IDbConnection _db;

    public KonumlarController(IDbConnection db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> Listele()
    {
        const string sql = @"
            SELECT KonumID, Ilce, Mahalle, BolgeAdi, AcikTarif, Enlem, Boylam
            FROM Konumlar
            ORDER BY KonumID";

        var liste = await _db.QueryAsync(sql);
        return Ok(liste);
    }

    [Authorize]
    [HttpPost]
    public async Task<IActionResult> Ekle([FromBody] KonumOlusturDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Ilce) ||
            string.IsNullOrWhiteSpace(dto.Mahalle) ||
            string.IsNullOrWhiteSpace(dto.BolgeAdi))
        {
            return BadRequest(new { mesaj = "İlçe, mahalle ve bölge adı zorunludur." });
        }

        const string insertSql = @"
            INSERT INTO Konumlar (Ilce, Mahalle, BolgeAdi, AcikTarif, Enlem, Boylam)
            VALUES (@Ilce, @Mahalle, @BolgeAdi, @AcikTarif, @Enlem, @Boylam);
            SELECT CAST(SCOPE_IDENTITY() AS INT);";

        try
        {
            var id = await _db.ExecuteScalarAsync<int>(insertSql, new
            {
                Ilce = dto.Ilce.Trim(),
                Mahalle = dto.Mahalle.Trim(),
                BolgeAdi = dto.BolgeAdi.Trim(),
                AcikTarif = string.IsNullOrWhiteSpace(dto.AcikTarif) ? null : dto.AcikTarif.Trim(),
                dto.Enlem,
                dto.Boylam
            });

            var olusan = await _db.QueryFirstAsync(
                "SELECT KonumID, Ilce, Mahalle, BolgeAdi, AcikTarif, Enlem, Boylam FROM Konumlar WHERE KonumID = @KonumID",
                new { KonumID = id });

            return StatusCode(201, olusan);
        }
        catch (SqlException ex) when (ex.Number == 547)
        {
            return BadRequest(new { mesaj = "Enlem (-90..90) veya boylam (-180..180) değeri geçersiz." });
        }
        catch (SqlException ex) when (ex.Number is 2627 or 2601)
        {
            // UQ_Konumlar_Ilce_Mahalle_Bolge: aynı ilçe/mahalle/bölge tekrar eklenemez.
            return Conflict(new { mesaj = "Bu konum zaten kayıtlı." });
        }
        catch (SqlException ex) when (ex.Number >= 50000)
        {
            return Conflict(new { mesaj = ex.Message });
        }
    }

    // K-1: İçinde nokta, fidan veya nöbet olan konum silinemez (FK NO ACTION -> 409 Conflict)
    [Authorize]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Sil(int id)
    {
        var mevcut = await _db.ExecuteScalarAsync<int>(
            "SELECT COUNT(1) FROM Konumlar WHERE KonumID = @KonumID",
            new { KonumID = id });

        if (mevcut == 0)
            return NotFound(new { mesaj = "Konum bulunamadı." });

        var bagliKayitSayisi = await _db.ExecuteScalarAsync<int>(@"
            SELECT
                (SELECT COUNT(1) FROM MamaNoktalari WHERE KonumID = @KonumID) +
                (SELECT COUNT(1) FROM Fidanlar WHERE KonumID = @KonumID) +
                (SELECT COUNT(1) FROM GonulluNobetleri WHERE KonumID = @KonumID)",
            new { KonumID = id });

        if (bagliKayitSayisi > 0)
            return Conflict(new { mesaj = "Bu konuma bağlı mama noktası, fidan veya nöbet bulunduğu için silinemez." });

        try
        {
            await _db.ExecuteAsync("DELETE FROM Konumlar WHERE KonumID = @KonumID", new { KonumID = id });
            return Ok(new { mesaj = "Konum silindi." });
        }
        catch (SqlException ex) when (ex.Number == 547)
        {
            return Conflict(new { mesaj = "Bu konuma bağlı mama noktası, fidan veya nöbet bulunduğu için silinemez." });
        }
    }
}
