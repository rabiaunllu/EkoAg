using System.Data;
using Dapper;
using EkoAg.Api.Dtos;

namespace EkoAg.Api.Repositories;

public class NobetRepository(IDbConnection db)
{
    public async Task<IEnumerable<NobetListeDto>> GetNobetlerAsync(int? konumId = null, DateTime? tarih = null)
    {
        var sql = """
            SELECT n.NobetID, n.GonulluID, CONCAT(g.Ad, N' ', g.Soyad) AS GonulluAdSoyad,
                   n.KonumID, k.Ilce, k.Mahalle, k.BolgeAdi,
                   n.NobetTarihi, n.BaslangicSaati, n.BitisSaati
            FROM GonulluNobetleri n
            JOIN Gonulluler g ON g.GonulluID = n.GonulluID
            JOIN Konumlar   k ON k.KonumID   = n.KonumID
            WHERE (@KonumID IS NULL OR n.KonumID = @KonumID)
              AND (@Tarih   IS NULL OR n.NobetTarihi = CAST(@Tarih AS DATE))
            ORDER BY n.NobetTarihi ASC, n.BaslangicSaati ASC;
            """;
        return await db.QueryAsync<NobetListeDto>(sql, new { KonumID = konumId, Tarih = tarih });
    }

    public async Task<bool> BaskaGonulluVarMiAsync(int gonulluId, NobetOlusturDto dto)
    {
        var sql = """
            SELECT COUNT(1)
            FROM GonulluNobetleri
            WHERE KonumID      = @KonumID
              AND NobetTarihi  = CAST(@NobetTarihi AS DATE)
              AND GonulluID   <> @GonulluID
              AND @BaslangicSaati < BitisSaati
              AND @BitisSaati     > BaslangicSaati;
            """;
        var count = await db.QuerySingleAsync<int>(sql, new
        {
            dto.KonumID,
            dto.NobetTarihi,
            GonulluID = gonulluId,
            dto.BaslangicSaati,
            dto.BitisSaati
        });
        return count > 0;
    }

    public async Task<int> NobetEkleAsync(int gonulluId, NobetOlusturDto dto)
    {
        var sql = """
            INSERT INTO GonulluNobetleri (GonulluID, KonumID, NobetTarihi, BaslangicSaati, BitisSaati)
            VALUES (@GonulluID, @KonumID, CAST(@NobetTarihi AS DATE), @BaslangicSaati, @BitisSaati);
            SELECT CAST(SCOPE_IDENTITY() AS INT);
            """;
        return await db.QuerySingleAsync<int>(sql, new
        {
            GonulluID = gonulluId,
            dto.KonumID,
            dto.NobetTarihi,
            dto.BaslangicSaati,
            dto.BitisSaati
        });
    }

    public async Task<(int GonulluID, DateTime NobetTarihi, TimeSpan BaslangicSaati)?> GetNobetKontrolAsync(int nobetId)
    {
        var sql = "SELECT GonulluID, NobetTarihi, BaslangicSaati FROM GonulluNobetleri WHERE NobetID = @NobetID;";
        return await db.QueryFirstOrDefaultAsync<(int, DateTime, TimeSpan)>(sql, new { NobetID = nobetId });
    }

    public async Task NobetSilAsync(int nobetId)
    {
        await db.ExecuteAsync("DELETE FROM GonulluNobetleri WHERE NobetID = @NobetID;", new { NobetID = nobetId });
    }
}
