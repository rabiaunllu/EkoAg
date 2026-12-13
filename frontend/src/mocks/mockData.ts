import type {
  BakimKaydi,
  BakimTuru,
  Fidan,
  Gonullu,
  GonulluNobeti,
  Konum,
  MamaNoktasi,
} from "../types/ekoag";

const saatOnce = (saat: number): string =>
  new Date(Date.now() - saat * 60 * 60 * 1000).toISOString();

const gunOnce = (gun: number): string =>
  new Date(Date.now() - gun * 24 * 60 * 60 * 1000).toISOString();

const gunSonraTarih = (gun: number): string => {
  const d = new Date(Date.now() + gun * 24 * 60 * 60 * 1000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export const mockGonulluler: Gonullu[] = [
  {
    GonulluID: 1,
    Ad: "Rabiya",
    Soyad: "Ünlü",
    Telefon: "0500 000 00 01",
    Eposta: "rabiya@example.com",
    KayitTarihi: "2026-03-01",
    AktifMi: true,
  },
  {
    GonulluID: 2,
    Ad: "Eymen",
    Soyad: "Dönmez",
    Telefon: "0500 000 00 02",
    Eposta: "eymen@example.com",
    KayitTarihi: "2026-03-02",
    AktifMi: true,
  },
  {
    GonulluID: 3,
    Ad: "Elif",
    Soyad: "Kıdıl",
    Telefon: "0500 000 00 03",
    Eposta: "elif@example.com",
    KayitTarihi: "2026-03-05",
    AktifMi: true,
  },
  {
    GonulluID: 4,
    Ad: "Ayşe",
    Soyad: "Demir",
    Telefon: "0500 000 00 04",
    Eposta: "ayse@example.com",
    KayitTarihi: "2026-03-10",
    AktifMi: true,
  },
  {
    GonulluID: 5,
    Ad: "Mehmet",
    Soyad: "Kaya",
    Telefon: "0500 000 00 05",
    Eposta: "mehmet@example.com",
    KayitTarihi: "2026-03-12",
    AktifMi: true,
  },
];

export const mockKonumlar: Konum[] = [
  {
    KonumID: 1,
    Ilce: "Maltepe",
    Mahalle: "Başıbüyük (Marmara RTE Külliyesi)",
    BolgeAdi: "Teknoloji Fakültesi Önü",
    AcikTarif: "Teknoloji Fakültesi girişindeki yeşil alan",
    Enlem: 40.9612,
    Boylam: 29.1534,
  },
  {
    KonumID: 2,
    Ilce: "Maltepe",
    Mahalle: "Başıbüyük (Marmara RTE Külliyesi)",
    BolgeAdi: "Orta Bahçe",
    AcikTarif: "Ana yemekhane ve kütüphane arasındaki bahçe",
    Enlem: 40.9620,
    Boylam: 29.1542,
  },
  {
    KonumID: 3,
    Ilce: "Kadıköy",
    Mahalle: "Göztepe (Marmara Kampüsü)",
    BolgeAdi: "Ana Giriş",
    AcikTarif: "Ana kapı solundaki ağaçlık alan",
    Enlem: 40.9863,
    Boylam: 29.0528,
  },
];

// Sabit referans tablosu (B-9)
export const mockBakimTurleri: BakimTuru[] = [
  { BakimTurID: 1, Kategori: "Mama-Su", TurAdi: "Mama Ekleme" },
  { BakimTurID: 2, Kategori: "Mama-Su", TurAdi: "Su Yenileme" },
  { BakimTurID: 3, Kategori: "Mama-Su", TurAdi: "Kap Temizliği" },
  { BakimTurID: 4, Kategori: "Fidan", TurAdi: "Fidan Sulama" },
  { BakimTurID: 5, Kategori: "Fidan", TurAdi: "Fidan Budama" },
  { BakimTurID: 6, Kategori: "Fidan", TurAdi: "Destek Kazığı Kontrolü" },
];

export const mockMamaNoktalari: MamaNoktasi[] = [
  {
    NoktaID: 1,
    KonumID: 1,
    NoktaAdi: "Orta Bahçe Mama Noktası",
    KapTuru: "Mama Kabı",
    SonBakimTarihi: saatOnce(30), // Gecikmiş (periyot 24 saat)
    BakimPeriyoduSaat: 24,
    AktifMi: true,
    Ilce: "Beşiktaş",
    Mahalle: "Yıldız Kampüsü",
    BolgeAdi: "Orta Bahçe",
    AcikTarif: "Ana binanın arkasındaki bahçe, çınar ağaçlarının yanı",
  },
  {
    NoktaID: 2,
    KonumID: 1,
    NoktaAdi: "Orta Bahçe Su İstasyonu",
    KapTuru: "Su Kabı",
    SonBakimTarihi: saatOnce(2), // Güncel
    BakimPeriyoduSaat: 24,
    AktifMi: true,
    Ilce: "Beşiktaş",
    Mahalle: "Yıldız Kampüsü",
    BolgeAdi: "Orta Bahçe",
    AcikTarif: "Ana binanın arkasındaki bahçe, çınar ağaçlarının yanı",
  },
  {
    NoktaID: 3,
    KonumID: 2,
    NoktaAdi: "Fakülte Önü İkili İstasyon",
    KapTuru: "İkili İstasyon",
    SonBakimTarihi: null, // Hiç bakım yok
    BakimPeriyoduSaat: 24,
    AktifMi: true,
    Ilce: "Beşiktaş",
    Mahalle: "Yıldız Kampüsü",
    BolgeAdi: "Mühendislik Fakültesi Önü",
    AcikTarif: "Fakülte girişinin sağındaki yeşil alan",
  },
  {
    NoktaID: 4,
    KonumID: 3,
    NoktaAdi: "Davutpaşa Giriş İstasyonu",
    KapTuru: "İkili İstasyon",
    SonBakimTarihi: saatOnce(20), // Yaklaşıyor (20/24 = 0.83)
    BakimPeriyoduSaat: 24,
    AktifMi: true,
    Ilce: "Esenler",
    Mahalle: "Davutpaşa Kampüsü",
    BolgeAdi: "Ana Giriş",
    AcikTarif: "Ana kapının solundaki park alanı",
  },
];

export const mockFidanlar: Fidan[] = [
  {
    FidanID: 1,
    KonumID: 1,
    FidanKodu: "FDN-MRM-01",
    AgacTuru: "Erguvan",
    DikimTarihi: "2026-03-15",
    SonBakimTarihi: gunOnce(5), // Gecikmiş (periyot 3 gün)
    SulamaPeriyoduGun: 3,
    Durum: "Canlı",
    Ilce: "Beşiktaş",
    Mahalle: "Yıldız Kampüsü",
    BolgeAdi: "Orta Bahçe",
  },
  {
    FidanID: 2,
    KonumID: 1,
    FidanKodu: "FDN-MRM-02",
    AgacTuru: "Çınar",
    DikimTarihi: "2026-03-15",
    SonBakimTarihi: gunOnce(1), // Güncel
    SulamaPeriyoduGun: 3,
    Durum: "Canlı",
    Ilce: "Beşiktaş",
    Mahalle: "Yıldız Kampüsü",
    BolgeAdi: "Orta Bahçe",
  },
  {
    FidanID: 3,
    KonumID: 3,
    FidanKodu: "FDN-GZT-01",
    AgacTuru: "Erguvan",
    DikimTarihi: gunOnce(2.5).slice(0, 10), // SonBakimTarihi NULL -> DikimTarihi baz alınır
    SonBakimTarihi: null,
    SulamaPeriyoduGun: 3,
    Durum: "Canlı",
    Ilce: "Esenler",
    Mahalle: "Davutpaşa Kampüsü",
    BolgeAdi: "Ana Giriş",
  },
  {
    FidanID: 4,
    KonumID: 2,
    FidanKodu: "FDN-MRM-03",
    AgacTuru: "Ihlamur",
    DikimTarihi: "2026-03-10",
    SonBakimTarihi: gunOnce(8),
    SulamaPeriyoduGun: 3,
    Durum: "Kurudu", // F-4: Kurumuş fidana bakım girilemez
    Ilce: "Beşiktaş",
    Mahalle: "Yıldız Kampüsü",
    BolgeAdi: "Mühendislik Fakültesi Önü",
  },
];

export const mockNobetler: GonulluNobeti[] = [
  {
    NobetID: 1,
    GonulluID: 1,
    KonumID: 1,
    NobetTarihi: gunSonraTarih(0), // Bugünkü nöbet
    BaslangicSaati: "18:00",
    BitisSaati: "19:30",
    GonulluAdSoyad: "Rabiya Ünlü",
    BolgeAdi: "Orta Bahçe",
    Mahalle: "Yıldız Kampüsü",
    Ilce: "Beşiktaş",
  },
  {
    NobetID: 2,
    GonulluID: 1,
    KonumID: 1,
    NobetTarihi: gunSonraTarih(1), // Yarın (N-4 demosu: Gönüllü 1 ve 2 aynı konumda çakışıyor)
    BaslangicSaati: "09:00",
    BitisSaati: "11:00",
    GonulluAdSoyad: "Rabiya Ünlü",
    BolgeAdi: "Orta Bahçe",
    Mahalle: "Yıldız Kampüsü",
    Ilce: "Beşiktaş",
  },
  {
    NobetID: 3,
    GonulluID: 2,
    KonumID: 1,
    NobetTarihi: gunSonraTarih(1),
    BaslangicSaati: "10:00",
    BitisSaati: "12:00",
    GonulluAdSoyad: "Eymen Dönmez",
    BolgeAdi: "Orta Bahçe",
    Mahalle: "Yıldız Kampüsü",
    Ilce: "Beşiktaş",
  },
  {
    NobetID: 4,
    GonulluID: 3,
    KonumID: 3,
    NobetTarihi: gunSonraTarih(1),
    BaslangicSaati: "14:00",
    BitisSaati: "16:00",
    GonulluAdSoyad: "Elif Kıdıl",
    BolgeAdi: "Ana Giriş",
    Mahalle: "Davutpaşa Kampüsü",
    Ilce: "Esenler",
  },
];

export const mockBakimKayitlari: BakimKaydi[] = [
  {
    KayitID: 1,
    GonulluID: 1,
    BakimTurID: 1,
    NoktaID: 1,
    FidanID: null,
    IslemTarihi: saatOnce(30),
    Aciklama: "Kap yarıya kadar doldu",
    GonulluAdSoyad: "Rabiya Ünlü",
    TurAdi: "Mama Ekleme",
    Kategori: "Mama-Su",
    HedefAdi: "Orta Bahçe Mama Noktası",
  },
  {
    KayitID: 2,
    GonulluID: 2,
    BakimTurID: 2,
    NoktaID: 2,
    FidanID: null,
    IslemTarihi: saatOnce(2),
    Aciklama: null,
    GonulluAdSoyad: "Eymen Dönmez",
    TurAdi: "Su Yenileme",
    Kategori: "Mama-Su",
    HedefAdi: "Orta Bahçe Su İstasyonu",
  },
  {
    KayitID: 3,
    GonulluID: 1,
    BakimTurID: 3,
    NoktaID: 4,
    FidanID: null,
    IslemTarihi: saatOnce(20), // 24 saat içinde ve GonulluID=1 => B-8 düzenle/sil aktif!
    Aciklama: "Kap yıkandı, temiz su eklendi.",
    GonulluAdSoyad: "Rabiya Ünlü",
    TurAdi: "Kap Temizliği",
    Kategori: "Mama-Su",
    HedefAdi: "Davutpaşa Giriş İstasyonu",
  },
  {
    KayitID: 4,
    GonulluID: 3,
    BakimTurID: 4,
    NoktaID: null,
    FidanID: 1,
    IslemTarihi: gunOnce(5),
    Aciklama: "Toprak kuruydu",
    GonulluAdSoyad: "Elif Kıdıl",
    TurAdi: "Fidan Sulama",
    Kategori: "Fidan",
    HedefAdi: "FDN-YLDZ-01 (Erguvan)",
  },
  {
    KayitID: 5,
    GonulluID: 3,
    BakimTurID: 4,
    NoktaID: null,
    FidanID: 2,
    IslemTarihi: gunOnce(1),
    Aciklama: null,
    GonulluAdSoyad: "Elif Kıdıl",
    TurAdi: "Fidan Sulama",
    Kategori: "Fidan",
    HedefAdi: "FDN-YLDZ-02 (Çınar)",
  },
];
