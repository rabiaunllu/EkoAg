namespace EkoAg.Api.Dtos;

public record NobetListeDto(
    int NobetID,
    int GonulluID,
    string Ad,
    string Soyad,
    int KonumID,
    string Ilce,
    string Mahalle,
    string BolgeAdi,
    DateTime NobetTarihi,
    TimeSpan BaslangicSaati,
    TimeSpan BitisSaati
);

public record NobetOlusturDto(
    int KonumID,
    DateTime NobetTarihi,
    TimeSpan BaslangicSaati,
    TimeSpan BitisSaati
);