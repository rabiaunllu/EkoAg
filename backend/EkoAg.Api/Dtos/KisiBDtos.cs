namespace EkoAg.Api.Dtos;

public record KonumOlusturDto(
    string Ilce,
    string Mahalle,
    string BolgeAdi,
    string? AcikTarif,
    decimal? Enlem = null,
    decimal? Boylam = null
);

public record MamaNoktasiOlusturDto(
    int KonumID,
    string NoktaAdi,
    string KapTuru,
    int BakimPeriyoduSaat = 24
);
