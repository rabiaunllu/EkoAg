using System.Security.Claims;
using EkoAg.Api.Dtos;
using EkoAg.Api.Repositories;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;

namespace EkoAg.Api.Controllers;

[ApiController]
[Route("api/nobetler")]
[Authorize]
public class NobetlerController(NobetRepository repo) : ControllerBase
{
    private int CurrentGonulluId =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<IActionResult> Listele([FromQuery] int? konumId, [FromQuery] DateTime? tarih)
    {
        var liste = await repo.GetNobetlerAsync(konumId, tarih);
        return Ok(liste);
    }

    [HttpPost]
    public async Task<IActionResult> Ekle([FromBody] NobetOlusturDto dto)
    {
        if (dto.BitisSaati <= dto.BaslangicSaati)
            return BadRequest(new { mesaj = "Bitiş saati başlangıçtan sonra olmalı." });

        var nobetBaslangic = dto.NobetTarihi.Date + dto.BaslangicSaati;
        if (nobetBaslangic < DateTime.Now)
            return BadRequest(new { mesaj = "Geçmiş tarihe veya saate nöbet eklenemez." });

        var baskaVar = await repo.BaskaGonulluVarMiAsync(CurrentGonulluId, dto);

        try
        {
            var yeniId = await repo.NobetEkleAsync(CurrentGonulluId, dto);
            return Created($"/api/nobetler/{yeniId}", new
            {
                nobetId = yeniId,
                mesaj = "Nöbet planlandı.",
                uyari = baskaVar ? "Bu saatte bu bölgede başka bir gönüllü de var." : null
            });
        }
        catch (SqlException ex) when (ex.Number is 2627 or 2601)
        {
            return Conflict(new { mesaj = "Bu nöbet zaten kayıtlı." });
        }
        catch (SqlException ex) when (ex.Number >= 50000)
        {
            return Conflict(new { mesaj = ex.Message });
        }
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> IptalEt(int id)
    {
        var nobet = await repo.GetNobetKontrolAsync(id);
        if (nobet is null) return NotFound(new { mesaj = "Nöbet bulunamadı." });

        if (nobet.Value.GonulluID != CurrentGonulluId)
            return StatusCode(403, new { mesaj = "Yalnızca kendi nöbetinizi iptal edebilirsiniz." });

        if (nobet.Value.NobetTarihi.Date + nobet.Value.BaslangicSaati <= DateTime.Now)
            return BadRequest(new { mesaj = "Başlamış veya geçmiş nöbet iptal edilemez." });

        await repo.NobetSilAsync(id);
        return Ok(new { mesaj = "Nöbet iptal edildi." });
    }
}
