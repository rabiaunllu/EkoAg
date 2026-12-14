import type {
  BakimKategorisi,
  BakimKaydi,
  BakimTuru,
  DurumHesapSonucu,
  Fidan,
  GonulluNobeti,
  KapTuru,
  MamaNoktasi,
} from "../types/ekoag";

const MS_PER_HOUR = 1000 * 60 * 60;

/**
 * İş kuralları (docs/01-is-kurallari.md - Durum hesabı):
 * - Geçen süre = şimdi - SonBakimTarihi
 * - Oran = geçen süre / periyot
 * - oran < 0.75 => Güncel
 * - 0.75 <= oran <= 1 => Yaklaşıyor
 * - oran > 1 => Gecikmiş
 * - Mama noktası için SonBakimTarihi NULL => "Hiç bakım yok" (gecikmiş listesine girer)
 */
export function hesaplaNoktaDurumu(
  nokta: Pick<MamaNoktasi, "SonBakimTarihi" | "BakimPeriyoduSaat">,
  simdi: Date = new Date(),
): DurumHesapSonucu {
  if (!nokta?.SonBakimTarihi) {
    return {
      durum: "Hiç bakım yok",
      oran: Number.POSITIVE_INFINITY,
      gecenSaat: Number.POSITIVE_INFINITY,
      hicBakimYok: true,
    };
  }

  const sonBakim = new Date(nokta.SonBakimTarihi);
  if (!Number.isFinite(sonBakim.getTime())) {
    return { durum: "Hiç bakım yok", oran: Number.POSITIVE_INFINITY, gecenSaat: Number.POSITIVE_INFINITY, hicBakimYok: true };
  }
  const gecenSaat = Math.max(0, (simdi.getTime() - sonBakim.getTime()) / MS_PER_HOUR);
  const periyot = nokta.BakimPeriyoduSaat > 0 ? nokta.BakimPeriyoduSaat : 24;
  const oran = gecenSaat / periyot;

  return {
    durum: orandanDurum(oran),
    oran,
    gecenSaat,
    hicBakimYok: false,
  };
}

/**
 * İş kuralları (docs/01-is-kurallari.md - Durum hesabı):
 * - Fidan için periyot = SulamaPeriyoduGun * 24 saat
 * - SonBakimTarihi NULL ise referans olarak DikimTarihi kullanılır.
 */
export function hesaplaFidanDurumu(
  fidan: Pick<Fidan, "SonBakimTarihi" | "DikimTarihi" | "SulamaPeriyoduGun">,
  simdi: Date = new Date(),
): DurumHesapSonucu {
  const referansStr = fidan?.SonBakimTarihi ?? fidan?.DikimTarihi;
  const referansTarih = new Date(referansStr);
  if (!referansStr || !Number.isFinite(referansTarih.getTime())) {
    return { durum: "Gecikmiş", oran: Number.POSITIVE_INFINITY, gecenSaat: Number.POSITIVE_INFINITY, hicBakimYok: !fidan?.SonBakimTarihi };
  }
  const gecenSaat = Math.max(0, (simdi.getTime() - referansTarih.getTime()) / MS_PER_HOUR);
  const periyotSaat = (fidan.SulamaPeriyoduGun > 0 ? fidan.SulamaPeriyoduGun : 3) * 24;
  const oran = gecenSaat / periyotSaat;

  return {
    durum: orandanDurum(oran),
    oran,
    gecenSaat,
    hicBakimYok: !fidan.SonBakimTarihi,
  };
}

function orandanDurum(oran: number): "Güncel" | "Yaklaşıyor" | "Gecikmiş" {
  if (oran < 0.75) return "Güncel";
  if (oran <= 1) return "Yaklaşıyor";
  return "Gecikmiş";
}

/**
 * B-2 & B-3: Bakım türlerini hedefin kategorisine ve kap türüne göre filtreler.
 * - Kategori = 'Mama-Su' / 'Fidan' (B-2)
 * - Mama Kabı => Su Yenileme hariç
 * - Su Kabı => Mama Ekleme hariç
 * - İkili İstasyon => tüm Mama-Su türleri
 */
export function filtreleBakimTurleri(
  turler: BakimTuru[],
  kategori: BakimKategorisi,
  kapTuru?: KapTuru,
): BakimTuru[] {
  const kategoriyeGore = turler.filter((t) => t.Kategori === kategori);
  if (kategori !== "Mama-Su" || !kapTuru || kapTuru === "İkili İstasyon") {
    return kategoriyeGore;
  }
  if (kapTuru === "Mama Kabı") {
    return kategoriyeGore.filter((t) => t.TurAdi !== "Su Yenileme");
  }
  if (kapTuru === "Su Kabı") {
    return kategoriyeGore.filter((t) => t.TurAdi !== "Mama Ekleme");
  }
  return kategoriyeGore;
}

/**
 * B-8: Bakım kaydını yalnızca giren gönüllü, kayıttan itibaren 24 saat içinde düzenler/siler.
 */
export function bakimDuzenlenebilirMi(
  kayit: Pick<BakimKaydi, "GonulluID" | "IslemTarihi">,
  aktifGonulluId: number | null | undefined,
  simdi: Date = new Date(),
): boolean {
  if (!aktifGonulluId || kayit.GonulluID !== aktifGonulluId) return false;
  const gecenSaat = (simdi.getTime() - new Date(kayit.IslemTarihi).getTime()) / MS_PER_HOUR;
  return gecenSaat >= 0 && gecenSaat <= 24;
}

/**
 * N-5: Nöbeti yalnızca sahibi iptal eder, başlamış nöbet iptal edilemez.
 */
export function nobetIptalEdilebilirMi(
  nobet: Pick<GonulluNobeti, "GonulluID" | "NobetTarihi" | "BaslangicSaati">,
  aktifGonulluId: number | null | undefined,
  simdi: Date = new Date(),
): boolean {
  if (!aktifGonulluId || nobet.GonulluID !== aktifGonulluId) return false;
  const tarih = tarihAnahtari(nobet.NobetTarihi);
  const saat = typeof nobet.BaslangicSaati === "string" ? nobet.BaslangicSaati.slice(0, 5) : "";
  if (!tarih || !/^\d{2}:\d{2}$/.test(saat)) return false;
  const baslangic = new Date(`${tarih}T${saat}:00`);
  return Number.isFinite(baslangic.getTime()) && baslangic.getTime() > simdi.getTime();
}

export function goreceliZamanFormatla(
  tarihStr: string | null,
  hicYokMetni = "Hiç bakım yok",
  simdi: Date = new Date(),
): string {
  if (!tarihStr) return hicYokMetni;
  const tarih = new Date(tarihStr);
  const farkMs = simdi.getTime() - tarih.getTime();
  const farkDakika = Math.floor(farkMs / (1000 * 60));

  if (farkDakika < 1) return "Az önce";
  if (farkDakika < 60) return `${farkDakika} dk önce`;

  const farkSaat = Math.floor(farkDakika / 60);
  if (farkSaat < 24) return `${farkSaat} saat önce`;

  const farkGun = Math.floor(farkSaat / 24);
  return `${farkGun} gün önce`;
}

export function tarihFormatla(tarihStr?: string | null): string {
  if (!tarihStr || !Number.isFinite(new Date(tarihStr).getTime())) return "Tarih bilinmiyor";
  const tarih = new Date(tarihStr);
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(tarih);
}

export function tarihSaatFormatla(tarihStr?: string | null): string {
  if (!tarihStr || !Number.isFinite(new Date(tarihStr).getTime())) return "Tarih bilinmiyor";
  const tarih = new Date(tarihStr);
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(tarih);
}

export function bugunIsoTarih(simdi: Date = new Date()): string {
  const y = simdi.getFullYear();
  const m = String(simdi.getMonth() + 1).padStart(2, "0");
  const d = String(simdi.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** API ISO tarihlerini ve yerel GG.AA.YYYY metinlerini takvim anahtarına dönüştürür. */
export function tarihAnahtari(tarih?: string | null): string {
  const deger = tarih?.trim();
  if (!deger) return "";
  const iso = deger.match(/^(\d{4}-\d{2}-\d{2})/);
  if (iso) return iso[1];
  const yerel = deger.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
  if (yerel) return `${yerel[3]}-${yerel[2]}-${yerel[1]}`;
  const tarihNesnesi = new Date(deger);
  return Number.isFinite(tarihNesnesi.getTime()) ? bugunIsoTarih(tarihNesnesi) : "";
}

export function saatDakikaSayisi(saat?: string | null): number {
  if (!saat || typeof saat !== "string") {
    return 0;
  }
  const [h, m] = saat.trim().split(":").map(Number);
  if (!Number.isInteger(h) || !Number.isInteger(m) || h < 0 || h > 23 || m < 0 || m > 59) {
    return 0;
  }
  return h * 60 + m;
}
export function saatlerCakisiyorMu(
  aBaslangic: string,
  aBitis: string,
  bBaslangic: string,
  bBitis: string,
): boolean {
  return (
    saatDakikaSayisi(aBaslangic) < saatDakikaSayisi(bBitis) &&
    saatDakikaSayisi(aBitis) > saatDakikaSayisi(bBaslangic)
  );
}
