using System.Data;
using System.Security.Claims;
using Dapper;
using EkoAg.Api.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;

namespace EkoAg.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BakimController : ControllerBase
{
    private readonly IDbConnection _db;

    public BakimController(IDbConnection db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> Listele(
        [FromQuery] int? noktaId,
        [FromQuery] int? fidanId,
        [FromQuery] int? gonulluId)
    {
        const string sql = @"
            SELECT b.KayitID, b.GonulluID, b.BakimTurID, b.NoktaID, b.FidanID,
                   b.IslemTarihi, b.Aciklama,
                   CONCAT(g.Ad, N' ', g.Soyad) AS GonulluAdSoyad,
                   bt.TurAdi, bt.Kategori,
                   COALESCE(m.NoktaAdi, CONCAT(f.FidanKodu, N' (', f.AgacTuru, N')')) AS HedefAdi
            FROM BakimKayitlari b
            INNER JOIN BakimTurleri bt ON bt.BakimTurID = b.BakimTurID
            INNER JOIN Gonulluler g ON g.GonulluID = b.GonulluID
            LEFT JOIN MamaNoktalari m ON m.NoktaID = b.NoktaID
            LEFT JOIN Fidanlar f ON f.FidanID = b.FidanID
            WHERE (@NoktaID IS NULL OR b.NoktaID = @NoktaID)
              AND (@FidanID IS NULL OR b.FidanID = @FidanID)
              AND (@GonulluID IS NULL OR b.GonulluID = @GonulluID)
            ORDER BY b.IslemTarihi DESC";

        var liste = await _db.QueryAsync(sql, new
        {
            NoktaID = noktaId,
            FidanID = fidanId,
            GonulluID = gonulluId
        });

        return Ok(liste);
    }

    [HttpGet("turler")]
    public async Task<IActionResult> Turler([FromQuery] string? kategori)
    {
        const string sql = @"
            SELECT BakimTurID, Kategori, TurAdi
            FROM BakimTurleri
            WHERE (@Kategori IS NULL OR Kategori = @Kategori)
            ORDER BY Kategori, BakimTurID";

        var liste = await _db.QueryAsync(sql, new { Kategori = kategori });
        return Ok(liste);
    }

    [HttpGet("fidan/{fidanId:int}")]
    public async Task<IActionResult> FidanGecmisi(int fidanId)
    {
        const string sql = @"
            SELECT b.KayitID, b.IslemTarihi, b.Aciklama,
                   bt.BakimTurID, bt.TurAdi, bt.Kategori,
                   g.GonulluID, g.Ad, g.Soyad
            FROM BakimKayitlari b
            INNER JOIN BakimTurleri bt ON bt.BakimTurID = b.BakimTurID
            INNER JOIN Gonulluler g ON g.GonulluID = b.GonulluID
            WHERE b.FidanID = @FidanID
            ORDER BY b.IslemTarihi DESC";

        var liste = await _db.QueryAsync(sql, new { FidanID = fidanId });
        return Ok(liste);
    }

    [HttpGet("nokta/{noktaId:int}")]
    public async Task<IActionResult> NoktaGecmisi(int noktaId)
    {
        const string sql = @"
            SELECT b.KayitID, b.IslemTarihi, b.Aciklama,
                   bt.BakimTurID, bt.TurAdi, bt.Kategori,
                   g.GonulluID, g.Ad, g.Soyad
            FROM BakimKayitlari b
            INNER JOIN BakimTurleri bt ON bt.BakimTurID = b.BakimTurID
            INNER JOIN Gonulluler g ON g.GonulluID = b.GonulluID
            WHERE b.NoktaID = @NoktaID
            ORDER BY b.IslemTarihi DESC";

        var liste = await _db.QueryAsync(sql, new { NoktaID = noktaId });
        return Ok(liste);
    }

    [Authorize]
    [HttpPost]
    public async Task<IActionResult> Ekle([FromBody] BakimEkleDto dto)
    {
        if ((dto.NoktaID is null && dto.FidanID is null) || (dto.NoktaID is not null && dto.FidanID is not null))
            return BadRequest(new { mesaj = "Hedef olarak yalnızca NoktaID veya FidanID gönderilmelidir." });

        if (!TryGetGonulluId(out var gonulluId))
            return Unauthorized(new { mesaj = "Geçersiz kullanıcı token'ı." });

        var aktifMi = await _db.QueryFirstOrDefaultAsync<bool?>(
            "SELECT AktifMi FROM Gonulluler WHERE GonulluID = @GonulluID",
            new { GonulluID = gonulluId });

        if (aktifMi is null)
            return Unauthorized(new { mesaj = "Gönüllü hesabı bulunamadı." });
        if (!aktifMi.Value)
            return StatusCode(403, new { mesaj = "Pasif gönüllü yeni bakım kaydı giremez." });

        // B-7: Tekrar uyarısı (son bakımın üzerinden periyodun yarısı geçmediyse)
        if (!dto.Onay)
        {
            var uyari = await KontrolEtTekrarUyarisi(dto.NoktaID, dto.FidanID);
            if (uyari is not null)
                return Conflict(new { onayGerekli = true, mesaj = uyari });
        }

        try
        {
            var kayitId = await _db.ExecuteScalarAsync<int>(
                "sp_BakimKaydiEkle",
                new
                {
                    GonulluID = gonulluId,
                    dto.BakimTurID,
                    dto.NoktaID,
                    dto.FidanID,
                    dto.Aciklama
                },
                commandType: CommandType.StoredProcedure);

            return StatusCode(201, new { kayitId, mesaj = "Bakım kaydı eklendi." });
        }
        catch (SqlException ex) when (ex.Number >= 50000)
        {
            return Conflict(new { mesaj = ex.Message });
        }
        catch (SqlException ex) when (ex.Number == 547)
        {
            return BadRequest(new { mesaj = "Gönüllü, bakım türü veya bakım hedefi geçersiz." });
        }
    }

    [Authorize]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Guncelle(int id, [FromBody] BakimGuncelleDto dto)
    {
        if (!TryGetGonulluId(out var gonulluId))
            return Unauthorized(new { mesaj = "Geçersiz kullanıcı token'ı." });

        var yetkiHatasi = await KontrolEtSahiplikVeSure(id, gonulluId);
        if (yetkiHatasi is not null) return yetkiHatasi;

        try
        {
            await _db.ExecuteAsync(
                "UPDATE BakimKayitlari SET BakimTurID = COALESCE(@BakimTurID, BakimTurID), Aciklama = @Aciklama WHERE KayitID = @KayitID",
                new { KayitID = id, dto.BakimTurID, dto.Aciklama });

            return Ok(new { mesaj = "Bakım kaydı güncellendi." });
        }
        catch (SqlException ex) when (ex.Number >= 50000)
        {
            return Conflict(new { mesaj = ex.Message });
        }
        catch (SqlException ex) when (ex.Number == 547)
        {
            return BadRequest(new { mesaj = "Bakım türü geçersiz." });
        }
    }

    [Authorize]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Sil(int id)
    {
        if (!TryGetGonulluId(out var gonulluId))
            return Unauthorized(new { mesaj = "Geçersiz kullanıcı token'ı." });

        var yetkiHatasi = await KontrolEtSahiplikVeSure(id, gonulluId);
        if (yetkiHatasi is not null) return yetkiHatasi;

        await _db.ExecuteAsync("DELETE FROM BakimKayitlari WHERE KayitID = @KayitID", new { KayitID = id });
        return Ok(new { mesaj = "Bakım kaydı silindi." });
    }

    private bool TryGetGonulluId(out int gonulluId)
    {
        var claim = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        return int.TryParse(claim, out gonulluId);
    }

    private async Task<string?> KontrolEtTekrarUyarisi(int? noktaId, int? fidanId)
    {
        if (noktaId is not null)
        {
            var nokta = await _db.QueryFirstOrDefaultAsync<(DateTime? SonBakimTarihi, int BakimPeriyoduSaat, DateTime SunucuSaati)>(
                "SELECT SonBakimTarihi, BakimPeriyoduSaat, SYSDATETIME() AS SunucuSaati FROM MamaNoktalari WHERE NoktaID = @NoktaID",
                new { NoktaID = noktaId });

            if (nokta.SonBakimTarihi is not null)
            {
                var gecenSaat = (nokta.SunucuSaati - nokta.SonBakimTarihi.Value).TotalHours;
                if (gecenSaat < nokta.BakimPeriyoduSaat / 2.0)
                    return $"Bu nokta {Math.Round(gecenSaat, 1)} saat önce doldurulmuş, yine de kaydedeyim mi?";
            }
        }
        else if (fidanId is not null)
        {
            var fidan = await _db.QueryFirstOrDefaultAsync<(DateTime? SonBakimTarihi, int SulamaPeriyoduGun, DateTime SunucuSaati)>(
                "SELECT SonBakimTarihi, SulamaPeriyoduGun, SYSDATETIME() AS SunucuSaati FROM Fidanlar WHERE FidanID = @FidanID",
                new { FidanID = fidanId });

            if (fidan.SonBakimTarihi is not null)
            {
                var gecenSaat = (fidan.SunucuSaati - fidan.SonBakimTarihi.Value).TotalHours;
                if (gecenSaat < (fidan.SulamaPeriyoduGun * 24.0) / 2.0)
                    return $"Bu fidan {Math.Round(gecenSaat, 1)} saat önce sulanmış, yine de kaydedeyim mi?";
            }
        }

        return null;
    }

    private async Task<IActionResult?> KontrolEtSahiplikVeSure(int kayitId, int gonulluId)
    {
        var kayit = await _db.QueryFirstOrDefaultAsync<(int GonulluID, DateTime IslemTarihi, DateTime SunucuSaati)>(
            "SELECT GonulluID, IslemTarihi, SYSDATETIME() AS SunucuSaati FROM BakimKayitlari WHERE KayitID = @KayitID",
            new { KayitID = kayitId });

        if (kayit == default)
            return NotFound(new { mesaj = "Bakım kaydı bulunamadı." });

        if (kayit.GonulluID != gonulluId)
            return StatusCode(403, new { mesaj = "Yalnızca kendi girdiğiniz bakım kaydını düzenleyebilir veya silebilirsiniz." });

        if ((kayit.SunucuSaati - kayit.IslemTarihi).TotalHours > 24)
            return StatusCode(403, new { mesaj = "Kayıttan itibaren 24 saat geçtiği için düzenleme veya silme yapılamaz." });

        return null;
    }
}
