using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using EkoAg.Api.Dtos;
using EkoAg.Api.Repositories;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.IdentityModel.Tokens;

namespace EkoAg.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(AuthRepository repo, IConfiguration config) : ControllerBase
{
    [HttpPost("kayit")]
    public async Task<IActionResult> Kayit([FromBody] KayitDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Eposta) || string.IsNullOrWhiteSpace(dto.Sifre))
            return BadRequest(new { mesaj = "E-posta ve şifre zorunludur." });

        try
        {
            var hash = BCrypt.Net.BCrypt.HashPassword(dto.Sifre);
            var id = await repo.KayitOlAsync(dto, hash);
            return Created("/api/auth/profil", new { gonulluId = id, mesaj = "Kayıt başarılı." });
        }
        catch (SqlException ex) when (ex.Number is 2627 or 2601)
        {
            return Conflict(new { mesaj = "Bu telefon veya e-posta zaten kayıtlı." });
        }
    }

    [HttpPost("giris")]
    public async Task<IActionResult> Giris([FromBody] GirisDto dto)
    {
        var user = await repo.GetByEpostaAsync(dto.Eposta);
        if (user is null || string.IsNullOrEmpty(user.Value.SifreHash) || !BCrypt.Net.BCrypt.Verify(dto.Sifre, user.Value.SifreHash))
            return Unauthorized(new { mesaj = "E-posta veya şifre hatalı." });

        if (!user.Value.AktifMi)
            return StatusCode(403, new { mesaj = "Hesabınız pasif." });

        var token = TokenUret(user.Value.GonulluID, user.Value.Eposta, $"{user.Value.Ad} {user.Value.Soyad}");
        return Ok(new
        {
            token,
            gonullu = new { user.Value.GonulluID, user.Value.Ad, user.Value.Soyad, user.Value.Eposta }
        });
    }

    [Authorize]
    [HttpGet("profil")]
    public async Task<IActionResult> Profil()
    {
        var id = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var profil = await repo.GetProfilAsync(id);
        return profil is null ? NotFound() : Ok(profil);
    }

    [Authorize]
    [HttpPut("pasife-al")]
    public async Task<IActionResult> PasifeAl()
    {
        var id = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        await repo.PasifeAlAsync(id);
        return Ok(new { mesaj = "Hesabınız pasife alındı." });
    }

    private string TokenUret(int gonulluId, string eposta, string tamAd)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(config["Jwt:Key"]!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, gonulluId.ToString()),
            new Claim(ClaimTypes.Email, eposta),
            new Claim(ClaimTypes.Name, tamAd)
        };

        var token = new JwtSecurityToken(
            issuer: config["Jwt:Issuer"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(int.Parse(config["Jwt:SureDakika"] ?? "480")),
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}