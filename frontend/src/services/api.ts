import axios, { AxiosError } from "axios";
import {
  mockBakimKayitlari,
  mockBakimTurleri,
  mockFidanlar,
  mockGonulluler,
  mockKonumlar,
  mockMamaNoktalari,
  mockNobetler,
} from "../mocks/mockData";
import type {
  AuthYaniti,
  BakimEkleIstegi,
  BakimGuncelleIstegi,
  BakimKaydi,
  BakimTuru,
  Fidan,
  FidanDurum,
  FidanEkleIstegi,
  GirisIstegi,
  Gonullu,
  GonulluNobeti,
  KayitIstegi,
  Konum,
  KonumEkleIstegi,
  MamaNoktasi,
  MamaNoktasiEkleIstegi,
  NobetEkleIstegi,
  NobetEkleYaniti,
} from "../types/ekoag";
import {
  bakimDuzenlenebilirMi,
  bugunIsoTarih,
  filtreleBakimTurleri,
  hesaplaNoktaDurumu,
  nobetIptalEdilebilirMi,
  saatDakikaSayisi,
  saatlerCakisiyorMu,
} from "../utils/durumHesapla";

export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";

const TOKEN_KEY = "ekoag_token";
const USER_KEY = "ekoag_user";

export class ApiError extends Error {
  status: number;
  mesaj: string;
  onayGerekli?: boolean;

  constructor(status: number, mesaj: string, onayGerekli?: boolean) {
    super(mesaj);
    this.name = "ApiError";
    this.status = status;
    this.mesaj = mesaj;
    this.onayGerekli = onayGerekli;
  }
}

export const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// API geçmişte hem camelCase hem PascalCase alanlarla çalıştı. Sadece veri
// alanlarını standartlaştırır; token, mesaj ve uyarı gibi sözleşmesi camelCase
// olan zarf alanlarına dokunmaz.
const pascalAlanlar: Record<string, string> = {
  gonulluID: "GonulluID", konumID: "KonumID", noktaID: "NoktaID", fidanID: "FidanID",
  kayitID: "KayitID", nobetID: "NobetID", bakimTurID: "BakimTurID",
};

function apiVerisiniNormalizeEt(veri: unknown): unknown {
  if (Array.isArray(veri)) return veri.map(apiVerisiniNormalizeEt);
  if (!veri || typeof veri !== "object") return veri;
  return Object.fromEntries(Object.entries(veri as Record<string, unknown>).map(([anahtar, deger]) => {
    const standartAnahtar = pascalAlanlar[anahtar] ?? (
      anahtar !== "token" && anahtar !== "gonullu" && anahtar !== "nobet" &&
      anahtar !== "mesaj" && anahtar !== "uyari" && anahtar !== "onayGerekli" &&
      anahtar !== "nobetId" && anahtar !== "kayitId" && anahtar !== "fidanId" &&
      /^[a-z]/.test(anahtar) ? `${anahtar[0].toUpperCase()}${anahtar.slice(1)}` : anahtar
    );
    return [standartAnahtar, apiVerisiniNormalizeEt(deger)];
  }));
}

function diziOlustur<T>(veri: unknown): T[] {
  return Array.isArray(veri) ? veri as T[] : [];
}

httpClient.interceptors.response.use((yanit) => {
  yanit.data = apiVerisiniNormalizeEt(yanit.data);
  return yanit;
});

// G-4: Kimlik bilgisi yalnızca Authorization: Bearer <token> header'ından gönderilir.
httpClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function handleAxiosError(err: unknown): never {
  if (err instanceof ApiError) throw err;
  if (axios.isAxiosError(err)) {
    const axErr = err as AxiosError<{ mesaj?: string; onayGerekli?: boolean }>;
    const status = axErr.response?.status ?? 500;
    const mesaj =
      axErr.response?.data?.mesaj || "Sunucu ile iletişim kurulurken bir hata oluştu.";
    const onayGerekli = axErr.response?.data?.onayGerekli;
    throw new ApiError(status, mesaj, onayGerekli);
  }
  throw new ApiError(500, "Beklenmeyen bir hata oluştu.");
}

// --- Oturum Yardımcıları ---

export function oturumKaydet(token: string, gonullu: Gonullu): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(gonullu));
}

export function oturumTemizle(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function kayitliOturumGetir(): { token: string; gonullu: Gonullu } | null {
  const token = localStorage.getItem(TOKEN_KEY);
  const userJson = localStorage.getItem(USER_KEY);
  if (!token || !userJson) return null;
  try {
    return { token, gonullu: JSON.parse(userJson) as Gonullu };
  } catch {
    return null;
  }
}

// --- Mock Durumu (Oturum içi bellek deposu) ---

const mockDb = {
  gonulluler: [...mockGonulluler],
  konumlar: [...mockKonumlar],
  noktalar: [...mockMamaNoktalari],
  fidanlar: [...mockFidanlar],
  bakimTurleri: [...mockBakimTurleri],
  bakimKayitlari: [...mockBakimKayitlari],
  nobetler: [...mockNobetler],
};

function mockAktifGonullu(): Gonullu {
  const oturum = kayitliOturumGetir();
  if (oturum) {
    const bulunan = mockDb.gonulluler.find(
      (g) => g.GonulluID === oturum.gonullu.GonulluID,
    );
    if (bulunan) return bulunan;
  }
  return mockDb.gonulluler[0];
}

function mockSonBakimYenidenHesapla(noktaId: number | null, fidanId: number | null): void {
  if (noktaId !== null) {
    const kayitlar = mockDb.bakimKayitlari
      .filter((k) => k.NoktaID === noktaId)
      .sort((a, b) => new Date(b.IslemTarihi).getTime() - new Date(a.IslemTarihi).getTime());
    const nokta = mockDb.noktalar.find((n) => n.NoktaID === noktaId);
    if (nokta) nokta.SonBakimTarihi = kayitlar[0]?.IslemTarihi ?? null;
  }
  if (fidanId !== null) {
    const kayitlar = mockDb.bakimKayitlari
      .filter((k) => k.FidanID === fidanId)
      .sort((a, b) => new Date(b.IslemTarihi).getTime() - new Date(a.IslemTarihi).getTime());
    const fidan = mockDb.fidanlar.find((f) => f.FidanID === fidanId);
    if (fidan) fidan.SonBakimTarihi = kayitlar[0]?.IslemTarihi ?? null;
  }
}

// --- Auth API ---

export const authApi = {
  async giris(istek: GirisIstegi): Promise<AuthYaniti> {
    if (!USE_MOCK) {
      try {
        const { data } = await httpClient.post<AuthYaniti>("/auth/giris", istek);
        oturumKaydet(data.token, data.gonullu);
        return apiVerisiniNormalizeEt(data) as AuthYaniti;
      } catch (e) {
        return handleAxiosError(e);
      }
    }

    const bulunan = mockDb.gonulluler.find(
      (g) => g.Eposta.toLowerCase() === istek.eposta.trim().toLowerCase(),
    );
    const gonullu = bulunan ?? mockDb.gonulluler[0];
    if (!gonullu.AktifMi) {
      throw new ApiError(403, "Hesabınız pasif");
    }
    const token = `mock-jwt-${gonullu.GonulluID}`;
    oturumKaydet(token, gonullu);
    return { token, gonullu };
  },

  async kayit(istek: KayitIstegi): Promise<AuthYaniti> {
    if (!USE_MOCK) {
      try {
        const { data } = await httpClient.post<AuthYaniti>("/auth/kayit", istek);
        oturumKaydet(data.token, data.gonullu);
        return apiVerisiniNormalizeEt(data) as AuthYaniti;
      } catch (e) {
        return handleAxiosError(e);
      }
    }

    const cakisma = mockDb.gonulluler.some(
      (g) =>
        g.Eposta.toLowerCase() === istek.eposta.trim().toLowerCase() ||
        g.Telefon.trim() === istek.telefon.trim(),
    );
    if (cakisma) {
      throw new ApiError(409, "Bu telefon veya e-posta zaten kayıtlı");
    }

    const yeni: Gonullu = {
      GonulluID: Math.max(0, ...mockDb.gonulluler.map((g) => g.GonulluID)) + 1,
      Ad: istek.ad.trim(),
      Soyad: istek.soyad.trim(),
      Telefon: istek.telefon.trim(),
      Eposta: istek.eposta.trim(),
      KayitTarihi: bugunIsoTarih(),
      AktifMi: true,
    };
    mockDb.gonulluler.push(yeni);
    const token = `mock-jwt-${yeni.GonulluID}`;
    oturumKaydet(token, yeni);
    return { token, gonullu: yeni };
  },
};

// --- Konum API ---

export const konumApi = {
  async listele(): Promise<Konum[]> {
    if (!USE_MOCK) {
      try {
        const { data } = await httpClient.get<Konum[]>("/konumlar");
        return diziOlustur<Konum>(data);
      } catch (e) {
        return handleAxiosError(e);
      }
    }
    return [...mockDb.konumlar];
  },

  async ekle(istek: KonumEkleIstegi): Promise<Konum> {
    if (!USE_MOCK) {
      try {
        const { data } = await httpClient.post<Konum>("/konumlar", istek);
        return apiVerisiniNormalizeEt(data) as Konum;
      } catch (e) {
        return handleAxiosError(e);
      }
    }
    const ilce = istek.ilce.trim();
    const mahalle = istek.mahalle.trim();
    const bolgeAdi = istek.bolgeAdi.trim();
    const ayniKonumVar = mockDb.konumlar.some(
      (k) =>
        k.Ilce.toLocaleLowerCase("tr-TR") === ilce.toLocaleLowerCase("tr-TR") &&
        k.Mahalle.toLocaleLowerCase("tr-TR") === mahalle.toLocaleLowerCase("tr-TR") &&
        k.BolgeAdi.toLocaleLowerCase("tr-TR") === bolgeAdi.toLocaleLowerCase("tr-TR"),
    );
    if (ayniKonumVar) throw new ApiError(409, "Bu konum zaten kayıtlı.");
    const yeni: Konum = {
      KonumID: Math.max(0, ...mockDb.konumlar.map((k) => k.KonumID)) + 1,
      Ilce: ilce,
      Mahalle: mahalle,
      BolgeAdi: bolgeAdi,
      AcikTarif: istek.acikTarif?.trim() || null,
      Enlem: istek.enlem ?? null,
      Boylam: istek.boylam ?? null,
    };
    mockDb.konumlar.push(yeni);
    return yeni;
  },

  async sil(konumId: number): Promise<void> {
    if (!USE_MOCK) {
      try {
        await httpClient.delete(`/konumlar/${konumId}`);
        return;
      } catch (e) {
        return handleAxiosError(e);
      }
    }
    const idx = mockDb.konumlar.findIndex((k) => k.KonumID === konumId);
    if (idx === -1) throw new ApiError(404, "Konum bulunamadı.");

    const bagliVar =
      mockDb.noktalar.some((n) => n.KonumID === konumId) ||
      mockDb.fidanlar.some((f) => f.KonumID === konumId) ||
      mockDb.nobetler.some((nb) => nb.KonumID === konumId);
    if (bagliVar) {
      throw new ApiError(
        409,
        "Bu konuma bağlı mama noktası, fidan veya nöbet bulunduğu için silinemez.",
      );
    }
    mockDb.konumlar.splice(idx, 1);
  },
};

// --- Mama Noktaları API ---

export const noktaApi = {
  async listele(): Promise<MamaNoktasi[]> {
    if (!USE_MOCK) {
      try {
        const { data } = await httpClient.get<MamaNoktasi[]>("/noktalar");
        return diziOlustur<MamaNoktasi>(data);
      } catch (e) {
        return handleAxiosError(e);
      }
    }
    return mockDb.noktalar.filter((n) => n.AktifMi);
  },

  async getir(noktaId: number): Promise<MamaNoktasi> {
    if (!USE_MOCK) {
      try {
        const { data } = await httpClient.get<MamaNoktasi>(`/noktalar/${noktaId}`);
        return apiVerisiniNormalizeEt(data) as MamaNoktasi;
      } catch (e) {
        return handleAxiosError(e);
      }
    }
    const nokta = mockDb.noktalar.find((n) => n.NoktaID === noktaId);
    if (!nokta) throw new ApiError(404, "Mama noktası bulunamadı.");
    return { ...nokta };
  },

  async ekle(istek: MamaNoktasiEkleIstegi): Promise<MamaNoktasi> {
    if (!USE_MOCK) {
      try {
        const { data } = await httpClient.post<MamaNoktasi>("/noktalar", istek);
        return apiVerisiniNormalizeEt(data) as MamaNoktasi;
      } catch (e) {
        return handleAxiosError(e);
      }
    }
    const konum = mockDb.konumlar.find((k) => k.KonumID === istek.konumId);
    if (!konum) throw new ApiError(400, "Geçersiz konum seçimi.");
    const noktaAdi = istek.noktaAdi.trim();
    const ayniNoktaVar = mockDb.noktalar.some(
      (n) =>
        n.KonumID === istek.konumId &&
        n.NoktaAdi.toLocaleLowerCase("tr-TR") === noktaAdi.toLocaleLowerCase("tr-TR"),
    );
    if (ayniNoktaVar) {
      throw new ApiError(409, "Bu konumda aynı isimde bir mama noktası zaten kayıtlı.");
    }
    const yeni: MamaNoktasi = {
      NoktaID: Math.max(0, ...mockDb.noktalar.map((n) => n.NoktaID)) + 1,
      KonumID: konum.KonumID,
      NoktaAdi: noktaAdi,
      KapTuru: istek.kapTuru,
      SonBakimTarihi: null,
      BakimPeriyoduSaat: istek.bakimPeriyoduSaat && istek.bakimPeriyoduSaat > 0 ? istek.bakimPeriyoduSaat : 24,
      AktifMi: true,
      Ilce: konum.Ilce,
      Mahalle: konum.Mahalle,
      BolgeAdi: konum.BolgeAdi,
      AcikTarif: konum.AcikTarif,
    };
    mockDb.noktalar.push(yeni);
    return yeni;
  },

  async pasifeAl(noktaId: number): Promise<void> {
    if (!USE_MOCK) {
      try {
        await httpClient.patch(`/noktalar/${noktaId}/pasif`);
        return;
      } catch (e) {
        return handleAxiosError(e);
      }
    }
    const nokta = mockDb.noktalar.find((n) => n.NoktaID === noktaId);
    if (!nokta) throw new ApiError(404, "Mama noktası bulunamadı.");
    nokta.AktifMi = false;
  },

  async gecmis(noktaId: number): Promise<BakimKaydi[]> {
    if (!USE_MOCK) {
      try {
        const { data } = await httpClient.get<BakimKaydi[]>(`/noktalar/${noktaId}/gecmis`);
        return diziOlustur<BakimKaydi>(data);
      } catch (e) {
        return handleAxiosError(e);
      }
    }
    return mockDb.bakimKayitlari
      .filter((k) => k.NoktaID === noktaId)
      .sort((a, b) => new Date(b.IslemTarihi).getTime() - new Date(a.IslemTarihi).getTime());
  },
};

// --- Dashboard API ---

export const dashboardApi = {
  async gecikmisNoktalar(): Promise<MamaNoktasi[]> {
    if (!USE_MOCK) {
      try {
        const { data } = await httpClient.get<MamaNoktasi[]>("/dashboard/gecikmis-noktalar");
        return diziOlustur<MamaNoktasi>(data);
      } catch (e) {
        return handleAxiosError(e);
      }
    }
    return mockDb.noktalar
      .filter((n) => n.AktifMi)
      .map((n) => {
        const hesap = hesaplaNoktaDurumu(n);
        return {
          ...n,
          GecenSaat: Number.isFinite(hesap.gecenSaat) ? hesap.gecenSaat : null,
          Oran: Number.isFinite(hesap.oran) ? hesap.oran : null,
          Durum: hesap.durum,
        };
      })
      .filter((n) => n.Durum === "Gecikmiş" || n.Durum === "Hiç bakım yok")
      .sort((a, b) => {
        const aNull = a.SonBakimTarihi === null ? 1 : 0;
        const bNull = b.SonBakimTarihi === null ? 1 : 0;
        if (aNull !== bNull) return bNull - aNull;
        return (b.Oran ?? 0) - (a.Oran ?? 0);
      });
  },
};

// --- Fidanlar API ---

export const fidanApi = {
  async listele(): Promise<Fidan[]> {
    if (!USE_MOCK) {
      try {
        const { data } = await httpClient.get<Fidan[]>("/fidanlar");
        return diziOlustur<Fidan>(data);
      } catch (e) {
        return handleAxiosError(e);
      }
    }
    return [...mockDb.fidanlar];
  },

  async ekle(istek: FidanEkleIstegi): Promise<Fidan> {
    if (!USE_MOCK) {
      try {
        const { data } = await httpClient.post<Fidan>("/fidanlar", istek);
        return apiVerisiniNormalizeEt(data) as Fidan;
      } catch (e) {
        return handleAxiosError(e);
      }
    }
    const konum = mockDb.konumlar.find((k) => k.KonumID === istek.konumId);
    if (!konum) throw new ApiError(400, "Geçersiz konum seçimi.");
    if (mockDb.fidanlar.some((f) => f.FidanKodu.toLowerCase() === istek.fidanKodu.trim().toLowerCase())) {
      throw new ApiError(409, "Bu fidan kodu zaten kayıtlı.");
    }
    if (istek.dikimTarihi > bugunIsoTarih()) {
      throw new ApiError(400, "Dikim tarihi gelecekte olamaz.");
    }
    const yeni: Fidan = {
      FidanID: Math.max(0, ...mockDb.fidanlar.map((f) => f.FidanID)) + 1,
      KonumID: konum.KonumID,
      FidanKodu: istek.fidanKodu.trim().toUpperCase(),
      AgacTuru: istek.agacTuru.trim(),
      DikimTarihi: istek.dikimTarihi,
      SonBakimTarihi: null,
      SulamaPeriyoduGun: istek.sulamaPeriyoduGun && istek.sulamaPeriyoduGun > 0 ? istek.sulamaPeriyoduGun : 3,
      Durum: "Canlı",
      Ilce: konum.Ilce,
      Mahalle: konum.Mahalle,
      BolgeAdi: konum.BolgeAdi,
    };
    mockDb.fidanlar.push(yeni);
    return yeni;
  },

  async durumGuncelle(fidanId: number, durum: FidanDurum): Promise<Fidan> {
    if (!USE_MOCK) {
      try {
        const { data } = await httpClient.patch<Fidan>(`/fidanlar/${fidanId}/durum`, { durum });
        return apiVerisiniNormalizeEt(data) as Fidan;
      } catch (e) {
        return handleAxiosError(e);
      }
    }
    const fidan = mockDb.fidanlar.find((f) => f.FidanID === fidanId);
    if (!fidan) throw new ApiError(404, "Fidan bulunamadı.");
    fidan.Durum = durum;
    return { ...fidan };
  },
};

// --- Bakım API ---

export const bakimApi = {
  async turler(): Promise<BakimTuru[]> {
    if (!USE_MOCK) {
      try {
        const { data } = await httpClient.get<BakimTuru[]>("/bakim-turleri");
        return diziOlustur<BakimTuru>(data);
      } catch (e) {
        return handleAxiosError(e);
      }
    }
    return [...mockDb.bakimTurleri];
  },

  async listele(filtre?: { noktaId?: number; fidanId?: number; gonulluId?: number }): Promise<BakimKaydi[]> {
    if (!USE_MOCK) {
      try {
        const { data } = await httpClient.get<BakimKaydi[]>("/bakim", { params: filtre });
        return diziOlustur<BakimKaydi>(data);
      } catch (e) {
        return handleAxiosError(e);
      }
    }
    return mockDb.bakimKayitlari
      .filter((k) => {
        if (filtre?.noktaId !== undefined && k.NoktaID !== filtre.noktaId) return false;
        if (filtre?.fidanId !== undefined && k.FidanID !== filtre.fidanId) return false;
        if (filtre?.gonulluId !== undefined && k.GonulluID !== filtre.gonulluId) return false;
        return true;
      })
      .sort((a, b) => new Date(b.IslemTarihi).getTime() - new Date(a.IslemTarihi).getTime());
  },

  async ekle(istek: BakimEkleIstegi): Promise<BakimKaydi> {
    if (!USE_MOCK) {
      try {
        // G-4: Gövdede asla GonulluID gönderilmez.
        const { data } = await httpClient.post<BakimKaydi>("/bakim", istek);
        return apiVerisiniNormalizeEt(data) as BakimKaydi;
      } catch (e) {
        return handleAxiosError(e);
      }
    }

    const aktif = mockAktifGonullu();
    if (!aktif.AktifMi) throw new ApiError(403, "Hesabınız pasif");

    const tur = mockDb.bakimTurleri.find((t) => t.BakimTurID === istek.bakimTurId);
    if (!tur) throw new ApiError(400, "Geçersiz bakım türü.");

    if (istek.noktaId !== undefined) {
      const nokta = mockDb.noktalar.find((n) => n.NoktaID === istek.noktaId);
      if (!nokta || !nokta.AktifMi) throw new ApiError(409, "Pasif noktaya bakım girilemez.");

      // B-2 & B-3
      const uyumlu = filtreleBakimTurleri([tur], "Mama-Su", nokta.KapTuru);
      if (uyumlu.length === 0) {
        throw new ApiError(409, "Bu bakım türü bu hedefe uygulanamaz");
      }

      // B-7: Son bakımın üzerinden periyodun yarısı geçmediyse 409 + onayGerekli
      if (nokta.SonBakimTarihi && !istek.onay) {
        const gecenSaat = (Date.now() - new Date(nokta.SonBakimTarihi).getTime()) / (1000 * 60 * 60);
        if (gecenSaat < nokta.BakimPeriyoduSaat / 2) {
          const saatYuvarli = Math.max(1, Math.round(gecenSaat));
          throw new ApiError(
            409,
            `Bu nokta ${saatYuvarli} saat önce bakım görmüş, yine de kaydedeyim mi?`,
            true,
          );
        }
      }

      const simdiIso = new Date().toISOString();
      const yeni: BakimKaydi = {
        KayitID: Math.max(0, ...mockDb.bakimKayitlari.map((k) => k.KayitID)) + 1,
        GonulluID: aktif.GonulluID,
        BakimTurID: tur.BakimTurID,
        NoktaID: nokta.NoktaID,
        FidanID: null,
        IslemTarihi: simdiIso,
        Aciklama: istek.aciklama?.trim() || null,
        GonulluAdSoyad: `${aktif.Ad} ${aktif.Soyad}`,
        TurAdi: tur.TurAdi,
        Kategori: tur.Kategori,
        HedefAdi: nokta.NoktaAdi,
      };
      mockDb.bakimKayitlari.unshift(yeni);
      mockSonBakimYenidenHesapla(nokta.NoktaID, null);
      return yeni;
    }

    if (istek.fidanId !== undefined) {
      const fidan = mockDb.fidanlar.find((f) => f.FidanID === istek.fidanId);
      if (!fidan || fidan.Durum !== "Canlı") {
        throw new ApiError(409, "Kurumuş veya sökülmüş fidana bakım girilemez.");
      }

      if (tur.Kategori !== "Fidan") {
        throw new ApiError(409, "Bu bakım türü bu hedefe uygulanamaz");
      }

      // B-7: Fidan periyodunun yarısı geçmediyse 409 + onayGerekli
      if (fidan.SonBakimTarihi && !istek.onay) {
        const gecenSaat = (Date.now() - new Date(fidan.SonBakimTarihi).getTime()) / (1000 * 60 * 60);
        const yariPeriyotSaat = (fidan.SulamaPeriyoduGun * 24) / 2;
        if (gecenSaat < yariPeriyotSaat) {
          const saatYuvarli = Math.max(1, Math.round(gecenSaat));
          throw new ApiError(
            409,
            `Bu fidan ${saatYuvarli} saat önce sulanmış, yine de kaydedeyim mi?`,
            true,
          );
        }
      }

      const simdiIso = new Date().toISOString();
      const yeni: BakimKaydi = {
        KayitID: Math.max(0, ...mockDb.bakimKayitlari.map((k) => k.KayitID)) + 1,
        GonulluID: aktif.GonulluID,
        BakimTurID: tur.BakimTurID,
        NoktaID: null,
        FidanID: fidan.FidanID,
        IslemTarihi: simdiIso,
        Aciklama: istek.aciklama?.trim() || null,
        GonulluAdSoyad: `${aktif.Ad} ${aktif.Soyad}`,
        TurAdi: tur.TurAdi,
        Kategori: tur.Kategori,
        HedefAdi: `${fidan.FidanKodu} (${fidan.AgacTuru})`,
      };
      mockDb.bakimKayitlari.unshift(yeni);
      mockSonBakimYenidenHesapla(null, fidan.FidanID);
      return yeni;
    }

    throw new ApiError(400, "Hedef (nokta veya fidan) belirtilmelidir.");
  },

  async guncelle(kayitId: number, istek: BakimGuncelleIstegi): Promise<BakimKaydi> {
    if (!USE_MOCK) {
      try {
        const { data } = await httpClient.put<BakimKaydi>(`/bakim/${kayitId}`, istek);
        return apiVerisiniNormalizeEt(data) as BakimKaydi;
      } catch (e) {
        return handleAxiosError(e);
      }
    }

    const aktif = mockAktifGonullu();
    const kayit = mockDb.bakimKayitlari.find((k) => k.KayitID === kayitId);
    if (!kayit) throw new ApiError(404, "Bakım kaydı bulunamadı.");
    if (!bakimDuzenlenebilirMi(kayit, aktif.GonulluID)) {
      throw new ApiError(403, "Yalnızca kendi kaydınızı 24 saat içinde düzenleyebilirsiniz.");
    }

    if (istek.bakimTurId !== undefined) {
      const tur = mockDb.bakimTurleri.find((t) => t.BakimTurID === istek.bakimTurId);
      if (tur) {
        kayit.BakimTurID = tur.BakimTurID;
        kayit.TurAdi = tur.TurAdi;
      }
    }
    if (istek.aciklama !== undefined) {
      kayit.Aciklama = istek.aciklama.trim() || null;
    }
    return { ...kayit };
  },

  async sil(kayitId: number): Promise<void> {
    if (!USE_MOCK) {
      try {
        await httpClient.delete(`/bakim/${kayitId}`);
        return;
      } catch (e) {
        return handleAxiosError(e);
      }
    }

    const aktif = mockAktifGonullu();
    const idx = mockDb.bakimKayitlari.findIndex((k) => k.KayitID === kayitId);
    if (idx === -1) throw new ApiError(404, "Bakım kaydı bulunamadı.");
    const kayit = mockDb.bakimKayitlari[idx];

    if (!bakimDuzenlenebilirMi(kayit, aktif.GonulluID)) {
      throw new ApiError(403, "Yalnızca kendi kaydınızı 24 saat içinde silebilirsiniz.");
    }

    mockDb.bakimKayitlari.splice(idx, 1);
    // B-6: SonBakimTarihi yeniden hesaplanır
    mockSonBakimYenidenHesapla(kayit.NoktaID, kayit.FidanID);
  },
};

// --- Nöbet API ---

export const nobetApi = {
  async listele(): Promise<GonulluNobeti[]> {
    if (!USE_MOCK) {
      try {
        const { data } = await httpClient.get<GonulluNobeti[]>("/nobetler");
        return diziOlustur<GonulluNobeti>(data);
      } catch (e) {
        if (axios.isAxiosError(e) && e.response?.status === 404) {
          return [];
        }
        return handleAxiosError(e);
      }
    }
    return [...mockDb.nobetler].sort((a, b) =>
      `${a.NobetTarihi} ${a.BaslangicSaati}`.localeCompare(`${b.NobetTarihi} ${b.BaslangicSaati}`),
    );
  },

  async ekle(istek: NobetEkleIstegi): Promise<NobetEkleYaniti> {
    // HTML time alanı HH:mm üretir; .NET TimeSpan bağlayıcısı için sabit
    // HH:mm:ss gönderilir. Zaten saniye içeren değerleri olduğu gibi korur.
    const saatApiFormati = (saat: string) => (/^\d{2}:\d{2}$/.test(saat) ? `${saat}:00` : saat);
    const istekGovdesi = {
      ...istek,
      baslangicSaati: saatApiFormati(istek.baslangicSaati),
      bitisSaati: saatApiFormati(istek.bitisSaati),
    };

    if (!USE_MOCK) {
      try {
        // G-4: Gövdede asla GonulluID gönderilmez.
        const { data } = await httpClient.post<NobetEkleYaniti>("/nobetler", istekGovdesi);
        return apiVerisiniNormalizeEt(data) as NobetEkleYaniti;
      } catch (e) {
        return handleAxiosError(e);
      }
    }

    const aktif = mockAktifGonullu();
    if (!aktif.AktifMi) throw new ApiError(403, "Pasif gönüllü nöbet alamaz");

    if (saatDakikaSayisi(istek.bitisSaati) <= saatDakikaSayisi(istek.baslangicSaati)) {
      throw new ApiError(400, "Bitiş saati başlangıçtan sonra olmalı");
    }

    if (istek.nobetTarihi < bugunIsoTarih()) {
      throw new ApiError(400, "Geçmiş tarihe nöbet eklenemez");
    }

    const konum = mockDb.konumlar.find((k) => k.KonumID === istek.konumId);
    if (!konum) throw new ApiError(400, "Geçersiz konum seçimi.");

    // N-3: Kendi nöbetiyle çakışma kontrolü
    const kendiCakisma = mockDb.nobetler.some(
      (n) =>
        n.GonulluID === aktif.GonulluID &&
        n.NobetTarihi === istek.nobetTarihi &&
        saatlerCakisiyorMu(istek.baslangicSaati, istek.bitisSaati, n.BaslangicSaati, n.BitisSaati),
    );
    if (kendiCakisma) {
      throw new ApiError(409, "Bu saatlerde çakışan nöbetiniz var");
    }

    // N-4: Aynı konumda aynı saatte başka gönüllü var mı? (Engellenmez, uyarılır)
    const baskaGonulluVar = mockDb.nobetler.some(
      (n) =>
        n.GonulluID !== aktif.GonulluID &&
        n.KonumID === istek.konumId &&
        n.NobetTarihi === istek.nobetTarihi &&
        saatlerCakisiyorMu(istek.baslangicSaati, istek.bitisSaati, n.BaslangicSaati, n.BitisSaati),
    );

    const yeni: GonulluNobeti = {
      NobetID: Math.max(0, ...mockDb.nobetler.map((n) => n.NobetID)) + 1,
      GonulluID: aktif.GonulluID,
      KonumID: konum.KonumID,
      NobetTarihi: istek.nobetTarihi,
      BaslangicSaati: istek.baslangicSaati,
      BitisSaati: istek.bitisSaati,
      GonulluAdSoyad: `${aktif.Ad} ${aktif.Soyad}`,
      BolgeAdi: konum.BolgeAdi,
      Mahalle: konum.Mahalle,
      Ilce: konum.Ilce,
    };
    mockDb.nobetler.push(yeni);

    return {
      nobet: yeni,
      uyari: baskaGonulluVar ? "Bu saatte bu bölgede başka bir gönüllü de var" : undefined,
    };
  },

  async iptal(nobetId: number): Promise<void> {
    if (!USE_MOCK) {
      try {
        await httpClient.delete(`/nobetler/${nobetId}`);
        return;
      } catch (e) {
        return handleAxiosError(e);
      }
    }

    const aktif = mockAktifGonullu();
    const idx = mockDb.nobetler.findIndex((n) => n.NobetID === nobetId);
    if (idx === -1) throw new ApiError(404, "Nöbet bulunamadı.");
    const nobet = mockDb.nobetler[idx];

    if (!nobetIptalEdilebilirMi(nobet, aktif.GonulluID)) {
      throw new ApiError(403, "Yalnızca kendi henüz başlamamış nöbetinizi iptal edebilirsiniz.");
    }

    mockDb.nobetler.splice(idx, 1);
  },
};
