// Veritabanı tablolarıyla (01_tablolar.sql & 02_alter_v2.sql) birebir uyumlu TypeScript tipleri

export type KapTuru = "Mama Kabı" | "Su Kabı" | "İkili İstasyon";
export type FidanDurum = "Canlı" | "Kurudu" | "Söküldü";
export type BakimKategorisi = "Mama-Su" | "Fidan";

export type DurumEtiketi = "Güncel" | "Yaklaşıyor" | "Gecikmiş" | "Hiç bakım yok";

export type Tab = "Ana Sayfa" | "Noktalar" | "Fidanlar" | "Nöbetler" | "Profil";

export interface Gonullu {
  GonulluID: number;
  Ad: string;
  Soyad: string;
  Telefon: string;
  Eposta: string;
  KayitTarihi: string;
  AktifMi: boolean;
}

export interface Konum {
  KonumID: number;
  Ilce: string;
  Mahalle: string;
  BolgeAdi: string;
  AcikTarif: string | null;
  Enlem?: number | null;
  Boylam?: number | null;
}

export interface MamaNoktasi {
  NoktaID: number;
  KonumID: number;
  NoktaAdi: string;
  KapTuru: KapTuru;
  SonBakimTarihi: string | null;
  BakimPeriyoduSaat: number;
  AktifMi: boolean;
  // View / JOIN ile gelebilen konum ve durum alanları
  Ilce?: string;
  Mahalle?: string;
  BolgeAdi?: string;
  AcikTarif?: string | null;
  GecenSaat?: number | null;
  Oran?: number | null;
  Durum?: DurumEtiketi;
}

export interface Fidan {
  FidanID: number;
  KonumID: number;
  FidanKodu: string;
  AgacTuru: string;
  DikimTarihi: string;
  SonBakimTarihi: string | null;
  SulamaPeriyoduGun: number;
  Durum: FidanDurum;
  // View / JOIN ile gelebilen konum alanları
  Ilce?: string;
  Mahalle?: string;
  BolgeAdi?: string;
}

export interface BakimTuru {
  BakimTurID: number;
  Kategori: BakimKategorisi;
  TurAdi: string;
}

export interface BakimKaydi {
  KayitID: number;
  GonulluID: number;
  BakimTurID: number;
  NoktaID: number | null;
  FidanID: number | null;
  IslemTarihi: string;
  Aciklama: string | null;
  // JOIN ile gelebilen okuma alanları
  GonulluAdSoyad?: string;
  TurAdi?: string;
  Kategori?: BakimKategorisi;
  HedefAdi?: string;
}

export interface GonulluNobeti {
  NobetID: number;
  GonulluID: number;
  KonumID: number;
  NobetTarihi: string; // YYYY-MM-DD
  BaslangicSaati: string; // HH:mm
  BitisSaati: string; // HH:mm
  // JOIN ile gelebilen okuma alanları
  GonulluAdSoyad?: string;
  BolgeAdi?: string;
  Mahalle?: string;
  Ilce?: string;
}

export interface DurumHesapSonucu {
  durum: DurumEtiketi;
  oran: number;
  gecenSaat: number;
  hicBakimYok: boolean;
}

// API istek ve yanıt tipleri (G-4: Hiçbir istek gövdesinde GonulluID bulunmaz)

export interface GirisIstegi {
  eposta: string;
  sifre: string;
}

export interface KayitIstegi {
  ad: string;
  soyad: string;
  telefon: string;
  eposta: string;
  sifre: string;
}

export interface AuthYaniti {
  token: string;
  gonullu: Gonullu;
}

export interface BakimEkleIstegi {
  noktaId?: number;
  fidanId?: number;
  bakimTurId: number;
  aciklama?: string;
  onay?: boolean;
}

export interface BakimGuncelleIstegi {
  bakimTurId?: number;
  aciklama?: string;
}

export interface BakimOnayYaniti {
  onayGerekli: true;
  mesaj: string;
}

export interface NobetEkleIstegi {
  konumId: number;
  nobetTarihi: string;
  baslangicSaati: string;
  bitisSaati: string;
}

export interface NobetEkleYaniti {
  // Mock akış yeni kaydı doğrudan verir; canlı API yalnızca nobetId döndürür.
  nobet?: GonulluNobeti;
  nobetId?: number;
  mesaj?: string;
  uyari?: string;
}

export interface KonumEkleIstegi {
  ilce: string;
  mahalle: string;
  bolgeAdi: string;
  acikTarif?: string;
  enlem?: number | null;
  boylam?: number | null;
}

export interface MamaNoktasiEkleIstegi {
  konumId: number;
  noktaAdi: string;
  kapTuru: KapTuru;
  bakimPeriyoduSaat?: number;
}

export interface FidanEkleIstegi {
  konumId: number;
  fidanKodu: string;
  agacTuru: string;
  dikimTarihi: string;
  sulamaPeriyoduGun?: number;
}
