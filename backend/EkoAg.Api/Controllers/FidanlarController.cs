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
    private static readonly string[] GecerliDurumlar = ["Canlı", "Kurudu", "Söküldü"];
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
        if (string.IsNullOrWhiteSpace(dto.FidanKodu) || string.IsNullOrWhiteSpace(dto.AgacTuru))
            return BadRequest(new { mesaj = "Fidan kodu ve ağaç türü zorunludur." });

        if (dto.SulamaPeriyoduGun <= 0)
            return BadRequest(new { mesaj = "Sulama periyodu 0'dan büyük olmalıdır." });

        if (dto.DikimTarihi == default)
            return BadRequest(new { mesaj = "Dikim tarihi zorunludur." });

        var sunucuBugun = await _db.ExecuteScalarAsync<DateTime>("SELECT CAST(SYSDATETIME() AS DATE)");
        if (dto.DikimTarihi.Date > sunucuBugun.Date)
            return BadRequest(new { mesaj = "Dikim tarihi gelecekte olamaz." });

        const string sql = @"
            INSERT INTO Fidanlar (KonumID, FidanKodu, AgacTuru, DikimTarihi, SulamaPeriyoduGun)
            VALUES (@KonumID, @FidanKodu, @AgacTuru, @DikimTarihi, @SulamaPeriyoduGun);
            SELECT CAST(SCOPE_IDENTITY() AS INT);";

        try
        {
            var id = await _db.ExecuteScalarAsync<int>(sql, new
            {
                dto.KonumID,
                FidanKodu = dto.FidanKodu.Trim(),
                AgacTuru = dto.AgacTuru.Trim(),
                dto.DikimTarihi,
                dto.SulamaPeriyoduGun
            });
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
        catch (SqlException ex) when (ex.Number == 547)
        {
            return BadRequest(new { mesaj = "Konum, dikim tarihi veya fidan bilgileri geçersiz." });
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
        if (string.IsNullOrWhiteSpace(dto.AgacTuru))
            return BadRequest(new { mesaj = "Ağaç türü zorunludur." });
        if (dto.SulamaPeriyoduGun <= 0)
            return BadRequest(new { mesaj = "Sulama periyodu 0'dan büyük olmalıdır." });
        if (string.IsNullOrWhiteSpace(dto.Durum) || !GecerliDurumlar.Contains(dto.Durum))
            return BadRequest(new { mesaj = "Fidan durumu Canlı, Kurudu veya Söküldü olmalıdır." });

        const string sql = @"
            UPDATE Fidanlar
            SET AgacTuru = @AgacTuru,
                SulamaPeriyoduGun = @SulamaPeriyoduGun,
                Durum = @Durum
            WHERE FidanID = @FidanID";

        try
        {
            var etkilenen = await _db.ExecuteAsync(sql, new
            {
                FidanID = id,
                AgacTuru = dto.AgacTuru.Trim(),
                dto.SulamaPeriyoduGun,
                dto.Durum
            });

            if (etkilenen == 0) return NotFound(new { mesaj = "Fidan bulunamadı." });
            return Ok(new { mesaj = "Fidan güncellendi." });
        }
        catch (SqlException ex) when (ex.Number == 547)
        {
            return BadRequest(new { mesaj = "Fidan alanlarından biri veri tabanı kurallarına uymuyor." });
        }
    }

    [Authorize]
    [HttpPatch("{id:int}/durum")]
    public async Task<IActionResult> DurumGuncelle(int id, [FromBody] FidanDurumDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Durum) || !GecerliDurumlar.Contains(dto.Durum))
            return BadRequest(new { mesaj = "Fidan durumu Canlı, Kurudu veya Söküldü olmalıdır." });

        int etkilenen;
        try
        {
            etkilenen = await _db.ExecuteAsync(
                "UPDATE Fidanlar SET Durum = @Durum WHERE FidanID = @FidanID",
                new { FidanID = id, dto.Durum });
        }
        catch (SqlException ex) when (ex.Number == 547)
        {
            return BadRequest(new { mesaj = "Fidan durumu veri tabanı kurallarına uymuyor." });
        }

        if (etkilenen == 0) return NotFound(new { mesaj = "Fidan bulunamadı." });
        return await Getir(id);
    }
}
