using System.Data;
using Dapper;
using Microsoft.AspNetCore.Mvc;

namespace EkoAg.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly IDbConnection _db;

    public DashboardController(IDbConnection db)
    {
        _db = db;
    }

    // A-6: vw_GecikmisNoktalar view'ından orana göre en gecikmiş en üstte olacak şekilde veri çekme
    [HttpGet("gecikmis-noktalar")]
    [HttpGet("/api/gecikmis")]
    public async Task<IActionResult> GecikmisNoktalar([FromQuery] bool tumunuGetir = false)
    {
        const string sql = @"
            SELECT NoktaID, KonumID, NoktaAdi, KapTuru,
                   BolgeAdi, Mahalle, Ilce,
                   SonBakimTarihi, BakimPeriyoduSaat,
                   GecenSaat, Oran, Durum
            FROM vw_GecikmisNoktalar
            WHERE (@TumunuGetir = 1 OR Durum IN (N'Gecikmiş', N'Hiç bakım yok'))
            ORDER BY CASE WHEN SonBakimTarihi IS NULL THEN 1 ELSE 0 END DESC,
                     Oran DESC,
                     NoktaID DESC";

        var liste = await _db.QueryAsync(sql, new { TumunuGetir = tumunuGetir ? 1 : 0 });
        return Ok(liste);
    }

    // A-6: vw_GecikmisFidanlar view'ından orana göre sıralı gecikmiş fidanlar
    [HttpGet("gecikmis-fidanlar")]
    public async Task<IActionResult> GecikmisFidanlar([FromQuery] bool tumunuGetir = false)
    {
        const string sql = @"
            SELECT FidanID, FidanKodu, AgacTuru, DikimTarihi,
                   KonumID, BolgeAdi, Mahalle, Ilce,
                   SonBakimTarihi, SulamaPeriyoduGun,
                   GecenSaat, Oran, Durum
            FROM vw_GecikmisFidanlar
            WHERE (@TumunuGetir = 1 OR Durum = N'Gecikmiş')
            ORDER BY Oran DESC, FidanID DESC";

        var liste = await _db.QueryAsync(sql, new { TumunuGetir = tumunuGetir ? 1 : 0 });
        return Ok(liste);
    }
}
