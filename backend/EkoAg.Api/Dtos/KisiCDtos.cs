namespace EkoAg.Api.Dtos;

public record FidanOlusturDto(
    int KonumID,
    string FidanKodu,
    string AgacTuru,
    DateTime DikimTarihi,
    int SulamaPeriyoduGun = 3
);

public record FidanGuncelleDto(
    string AgacTuru,
    int SulamaPeriyoduGun,
    string Durum
);

public record FidanDurumDto(
    string Durum
);

public record BakimEkleDto(
    int BakimTurID,
    int? NoktaID,
    int? FidanID,
    string? Aciklama,
    bool Onay = false
);

public record BakimGuncelleDto(
    int? BakimTurID,
    string? Aciklama
);
