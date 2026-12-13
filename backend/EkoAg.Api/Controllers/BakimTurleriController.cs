using System.Data;
using Dapper;
using Microsoft.AspNetCore.Mvc;

namespace EkoAg.Api.Controllers;

[ApiController]
[Route("api/bakim-turleri")]
public class BakimTurleriController : ControllerBase
{
    private readonly IDbConnection _db;

    public BakimTurleriController(IDbConnection db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> Listele([FromQuery] string? kategori)
    {
        const string sql = @"
            SELECT BakimTurID, Kategori, TurAdi
            FROM BakimTurleri
            WHERE (@Kategori IS NULL OR Kategori = @Kategori)
            ORDER BY Kategori, BakimTurID";

        var liste = await _db.QueryAsync(sql, new { Kategori = kategori });
        return Ok(liste);
    }
}
