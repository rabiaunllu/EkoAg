namespace EkoAg.Api.Dtos;

public record KayitDto(string Ad, string Soyad, string Telefon, string Eposta, string Sifre);
public record GirisDto(string Eposta, string Sifre);
public record GonulluProfilDto(int GonulluID, string Ad, string Soyad, string Telefon, string Eposta, DateTime KayitTarihi, bool AktifMi);