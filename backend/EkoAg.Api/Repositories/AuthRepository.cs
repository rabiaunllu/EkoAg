using System.Data;
using Dapper;
using EkoAg.Api.Dtos;

namespace EkoAg.Api.Repositories;

public class AuthRepository(IDbConnection db)
{
    public async Task<int> KayitOlAsync(KayitDto dto, string sifreHash)
    {
        var sql = """
            INSERT INTO Gonulluler (Ad, Soyad, Telefon, Eposta, SifreHash)
            VALUES (@Ad, @Soyad, @Telefon, @Eposta, @SifreHash);
            SELECT CAST(SCOPE_IDENTITY() AS INT);
            """;
        return await db.QuerySingleAsync<int>(sql, new { dto.Ad, dto.Soyad, dto.Telefon, dto.Eposta, SifreHash = sifreHash });
    }

    public async Task<(int GonulluID, string Ad, string Soyad, string Telefon, string Eposta, DateTime KayitTarihi, string? SifreHash, bool AktifMi)?> GetByEpostaAsync(string eposta)
    {
        var sql = "SELECT GonulluID, Ad, Soyad, Telefon, Eposta, KayitTarihi, SifreHash, AktifMi FROM Gonulluler WHERE Eposta = @Eposta;";
        return await db.QueryFirstOrDefaultAsync<(int, string, string, string, string, DateTime, string?, bool)>(sql, new { Eposta = eposta });
    }

    public async Task<GonulluProfilDto?> GetProfilAsync(int gonulluId)
    {
        var sql = "SELECT GonulluID, Ad, Soyad, Telefon, Eposta, KayitTarihi, AktifMi FROM Gonulluler WHERE GonulluID = @GonulluID;";
        return await db.QueryFirstOrDefaultAsync<GonulluProfilDto>(sql, new { GonulluID = gonulluId });
    }

    public async Task PasifeAlAsync(int gonulluId)
    {
        await db.ExecuteAsync("UPDATE Gonulluler SET AktifMi = 0 WHERE GonulluID = @GonulluID;", new { GonulluID = gonulluId });
    }
}
