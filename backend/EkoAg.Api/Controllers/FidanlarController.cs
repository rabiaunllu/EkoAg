using System.Data;
using Dapper;
using EkoAg.Api.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;

namespace EkoAg.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class FidanlarController : ControllerBase
{
    private readonly IDbConnection _db;

    public FidanlarController(IDbConnection db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> Listele([FromQuery] int? konumId, [FromQuery] string? durum)
    {
        var sql = @"
            SELECT f.FidanID, f.KonumID, k.BolgeAdi, k.Mahalle, k.Ilce,
                   f.FidanKodu, f.AgacTuru, f.DikimTarihi, f.SonBakimTarihi,
                   f.SulamaPeriyoduGun, f.Durum,
                   v.GecenSaat, v.Oran, v.Durum AS BakimDurumu
            FROM Fidanlar f
            INNER JOIN Konumlar k ON k.KonumID = f.KonumID
            LEFT JOIN vw_GecikmisFidanlar v ON v.FidanID = f.FidanID
            WHERE (@KonumID IS NULL OR f.KonumID = @KonumID)
              AND (@Durum IS NULL OR f.Durum = @Durum)
            ORDER BY ISNULL(v.Oran, -1) DESC, f.FidanID DESC";

        var liste = await _db.QueryAsync(sql, new { KonumID = konumId, Durum = durum });
        return Ok(liste);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Getir(int id)
    {
        var sql = @"
            SELECT f.FidanID, f.KonumID, k.BolgeAdi, k.Mahalle, k.Ilce,
                   f.FidanKodu, f.AgacTuru, f.DikimTarihi, f.SonBakimTarihi,
                   f.SulamaPeriyoduGun, f.Durum,
                   v.GecenSaat, v.Oran, v.Durum AS BakimDurumu
            FROM Fidanlar f
            INNER JOIN Konumlar k ON k.KonumID = f.KonumID
            LEFT JOIN vw_GecikmisFidanlar v ON v.FidanID = f.FidanID
            WHERE f.FidanID = @FidanID";

        var fidan = await _db.QueryFirstOrDefaultAsync(sql, new { FidanID = id });
        if (fidan is null) return NotFound(new { mesaj = "Fidan bulunamadı." });
        return Ok(fidan);
    }

    [Authorize]
    [HttpPost]
    public async Task<IActionResult> Ekle([FromBody] FidanOlusturDto dto)
    {
        if (dto.DikimTarihi.Date > DateTime.Today)
            return BadRequest(new { mesaj = "Dikim tarihi gelecekte olamaz." });

        const string sql = @"
            INSERT INTO Fidanlar (KonumID, FidanKodu, AgacTuru, DikimTarihi, SulamaPeriyoduGun)
            VALUES (@KonumID, @FidanKodu, @AgacTuru, @DikimTarihi, @SulamaPeriyoduGun);
            SELECT CAST(SCOPE_IDENTITY() AS INT);";

        try
        {
            var id = await _db.ExecuteScalarAsync<int>(sql, dto);
            // İstemci, ekleme sonucunda doğrudan Fidan nesnesini kullanır.
            var fidan = await _db.QueryFirstAsync(@"
                SELECT f.FidanID, f.KonumID, k.BolgeAdi, k.Mahalle, k.Ilce,
                       f.FidanKodu, f.AgacTuru, f.DikimTarihi, f.SonBakimTarihi,
                       f.SulamaPeriyoduGun, f.Durum
                FROM Fidanlar f INNER JOIN Konumlar k ON k.KonumID = f.KonumID
                WHERE f.FidanID = @FidanID", new { FidanID = id });
            return CreatedAtAction(nameof(Getir), new { id }, fidan);
        }
        catch (SqlException ex) when (ex.Number is 2627 or 2601)
        {
            return Conflict(new { mesaj = "Bu fidan kodu zaten kayıtlı." });
        }
        catch (SqlException ex) when (ex.Number >= 50000)
        {
            return Conflict(new { mesaj = ex.Message });
        }
    }

    [Authorize]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Guncelle(int id, [FromBody] FidanGuncelleDto dto)
    {
        const string sql = @"
            UPDATE Fidanlar
            SET AgacTuru = @AgacTuru,
                SulamaPeriyoduGun = @SulamaPeriyoduGun,
                Durum = @Durum
            WHERE FidanID = @FidanID";

        var etkilenen = await _db.ExecuteAsync(sql, new
        {
            FidanID = id,
            dto.AgacTuru,
            dto.SulamaPeriyoduGun,
            dto.Durum
        });

        if (etkilenen == 0) return NotFound(new { mesaj = "Fidan bulunamadı." });
        return Ok(new { mesaj = "Fidan güncellendi." });
    }

    [Authorize]
    [HttpPatch("{id:int}/durum")]
    public async Task<IActionResult> DurumGuncelle(int id, [FromBody] FidanDurumDto dto)
    {
        var etkilenen = await _db.ExecuteAsync(
            "UPDATE Fidanlar SET Durum = @Durum WHERE FidanID = @FidanID",
            new { FidanID = id, dto.Durum });

        if (etkilenen == 0) return NotFound(new { mesaj = "Fidan bulunamadı." });
        return await Getir(id);
    }
}
