import { useCallback, useEffect, useState } from "react";
import { BakimModal, type BakimHedef } from "./components/BakimModal";
import { Icon, type IconName } from "./components/Icon";
import { Logo } from "./components/Logo";
import { Toast, type ToastType } from "./components/Toast";
import { YeniKayitModal, type KayitTipi } from "./components/YeniKayitModal";
import { mockGonulluler } from "./mocks/mockData";
import { AuthPage } from "./pages/AuthPage";
import { DashboardPage } from "./pages/DashboardPage";
import { FidanlarPage } from "./pages/FidanlarPage";
import { NobetlerPage } from "./pages/NobetlerPage";
import { NoktaDetailPage } from "./pages/NoktaDetailPage";
import { NoktalarPage } from "./pages/NoktalarPage";
import { ProfilPage } from "./pages/ProfilPage";
import {
  USE_MOCK,
  bakimApi,
  dashboardApi,
  fidanApi,
  kayitliOturumGetir,
  konumApi,
  nobetApi,
  noktaApi,
  oturumKaydet,
  oturumTemizle,
} from "./services/api";
import type {
  BakimKaydi,
  BakimTuru,
  Fidan,
  Gonullu,
  GonulluNobeti,
  Konum,
  MamaNoktasi,
  Tab,
} from "./types/ekoag";

const navItems: { label: Tab; icon: IconName }[] = [
  { label: "Ana Sayfa", icon: "home" },
  { label: "Noktalar", icon: "pin" },
  { label: "Fidanlar", icon: "leaf" },
  { label: "Nöbetler", icon: "calendar" },
  { label: "Profil", icon: "user" },
];

export default function App() {
  const [aktifGonullu, setAktifGonullu] = useState<Gonullu | null>(() => {
    const kayitli = kayitliOturumGetir();
    if (kayitli) return kayitli.gonullu;
    if (USE_MOCK) {
      oturumKaydet(`mock-jwt-${mockGonulluler[0].GonulluID}`, mockGonulluler[0]);
      return mockGonulluler[0];
    }
    return null;
  });

  const [activeTab, setActiveTab] = useState<Tab>("Ana Sayfa");
  const [detailNoktaId, setDetailNoktaId] = useState<number | null>(null);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  const [konumlar, setKonumlar] = useState<Konum[]>([]);
  const [noktalar, setNoktalar] = useState<MamaNoktasi[]>([]);
  const [gecikmisNoktalar, setGecikmisNoktalar] = useState<MamaNoktasi[]>([]);
  const [fidanlar, setFidanlar] = useState<Fidan[]>([]);
  const [nobetler, setNobetler] = useState<GonulluNobeti[]>([]);
  const [turler, setTurler] = useState<BakimTuru[]>([]);
  const [bakimKayitlari, setBakimKayitlari] = useState<BakimKaydi[]>([]);

  const [bakimHedef, setBakimHedef] = useState<BakimHedef | null>(null);
  const [yeniKayitTipi, setYeniKayitTipi] = useState<KayitTipi | null>(null);

  const notify = useCallback((message: string, type: ToastType = "success") => {
    setToast({ message, type });
  }, []);

  const notifyError = useCallback((message: string) => {
    setToast({ message, type: "error" });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const verileriYukle = useCallback(async () => {
    if (!aktifGonullu) return;
    const sonuclar = await Promise.allSettled([
      konumApi.listele(),
      noktaApi.listele(),
      dashboardApi.gecikmisNoktalar(),
      fidanApi.listele(),
      nobetApi.listele(),
      bakimApi.turler(),
      bakimApi.listele(),
    ]);

    const [k, n, gn, f, nb, t, b] = sonuclar;
    if (k.status === "fulfilled") setKonumlar(k.value);
    if (n.status === "fulfilled") setNoktalar(n.value);
    if (gn.status === "fulfilled") setGecikmisNoktalar(gn.value);
    if (f.status === "fulfilled") setFidanlar(f.value);
    if (nb.status === "fulfilled") setNobetler(nb.value);
    if (t.status === "fulfilled") setTurler(t.value);
    if (b.status === "fulfilled") setBakimKayitlari(b.value);

    const hepsiBasarisiz = sonuclar.every((s) => s.status === "rejected");
    if (hepsiBasarisiz) {
      notifyError("Veriler yüklenirken bir sorun oluştu.");
    }
  }, [aktifGonullu, notifyError]);

  useEffect(() => {
    void verileriYukle();
  }, [verileriYukle]);

  if (!aktifGonullu) {
    return (
      <AuthPage
        onLogin={(gonullu) => {
          setAktifGonullu(gonullu);
          setActiveTab("Ana Sayfa");
          setDetailNoktaId(null);
        }}
      />
    );
  }

  const navigate = (tab: Tab) => {
    setDetailNoktaId(null);
    setActiveTab(tab);
  };

  const detailNokta =
    detailNoktaId !== null ? noktalar.find((n) => n.NoktaID === detailNoktaId) ?? null : null;

  const seciliBolge = konumlar[0]
    ? `${konumlar[0].Mahalle} · ${konumlar[0].Ilce}`
    : "İstanbul";

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#183025]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-[#173A29] px-4 py-6 text-white md:flex">
        <button
          type="button"
          onClick={() => navigate("Ana Sayfa")}
          className="min-h-12 rounded-xl px-2 text-left focus-visible:outline-2 focus-visible:outline-white"
        >
          <Logo />
        </button>
        <nav className="mt-9 space-y-1.5" aria-label="Ana menü">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => navigate(item.label)}
              aria-current={!detailNokta && activeTab === item.label ? "page" : undefined}
              className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-[background-color,color,scale] active:scale-[0.96] ${
                !detailNokta && activeTab === item.label
                  ? "bg-white text-[#256640]"
                  : "text-white/68 hover:bg-white/8 hover:text-white"
              }`}
            >
              <Icon name={item.icon} />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="mt-auto rounded-2xl bg-white/8 p-4">
          <p className="text-sm font-semibold text-[#A7DDB8]">Toplam bakım</p>
          <p className="mt-2 text-2xl font-bold">{bakimKayitlari.length} kayıt</p>
          <p className="mt-1 text-xs text-white/55">birlikte tamamlandı</p>
        </div>
      </aside>

      <div className="md:pl-64">
        <header className="sticky top-0 z-20 border-b border-[#E7EAE5] bg-[#F7F8F5]/90 px-4 py-3 backdrop-blur-lg sm:px-6 md:px-8">
          <div className="mx-auto flex max-w-6xl items-center justify-between">
            <button type="button" onClick={() => navigate("Ana Sayfa")} className="min-h-12 md:hidden">
              <Logo compact />
            </button>
            <div className="hidden md:block">
              <p className="text-xs text-[#7A867F]">Aktif bölge</p>
              <p className="mt-0.5 text-sm font-semibold">{seciliBolge}</p>
            </div>
            <button
              type="button"
              onClick={() => notify("Yeni bildirimin bulunmuyor.")}
              className="relative flex size-12 items-center justify-center rounded-xl bg-white shadow-[0_0_0_1px_rgba(28,52,38,.07)]"
              aria-label="Bildirimleri aç"
            >
              <Icon name="bell" />
              <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-[#F2A93B] ring-2 ring-white" />
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 md:px-8 md:pb-10 md:pt-8">
          {detailNokta ? (
            <NoktaDetailPage
              nokta={detailNokta}
              aktifGonullu={aktifGonullu}
              turler={turler}
              gecmis={bakimKayitlari}
              onBack={() => setDetailNoktaId(null)}
              onRefresh={verileriYukle}
              notify={(m) => notify(m, "success")}
              notifyError={notifyError}
            />
          ) : activeTab === "Ana Sayfa" ? (
            <DashboardPage
              aktifGonullu={aktifGonullu}
              noktalar={noktalar}
              gecikmisNoktalarListesi={gecikmisNoktalar}
              fidanlar={fidanlar}
              nobetler={nobetler}
              onBakimAc={setBakimHedef}
              onNoktaDetay={(n) => setDetailNoktaId(n.NoktaID)}
              onNobetlereGit={() => navigate("Nöbetler")}
            />
          ) : activeTab === "Noktalar" ? (
            <NoktalarPage
              noktalar={noktalar}
              onOpenDetail={(n) => setDetailNoktaId(n.NoktaID)}
              onBakimAc={setBakimHedef}
              onYeniNokta={() => setYeniKayitTipi("nokta")}
              onYeniKonum={() => setYeniKayitTipi("konum")}
            />
          ) : activeTab === "Fidanlar" ? (
            <FidanlarPage
              fidanlar={fidanlar}
              onBakimAc={setBakimHedef}
              onYeniFidan={() => setYeniKayitTipi("fidan")}
            />
          ) : activeTab === "Nöbetler" ? (
            <NobetlerPage
              aktifGonullu={aktifGonullu}
              konumlar={konumlar}
              nobetler={nobetler}
              onRefresh={verileriYukle}
              notify={(m) => notify(m, "success")}
              notifyError={notifyError}
            />
          ) : (
            <ProfilPage
              aktifGonullu={aktifGonullu}
              nobetler={nobetler}
              bakimKayitlari={bakimKayitlari}
              onRefresh={verileriYukle}
              onLogout={() => {
                oturumTemizle();
                setAktifGonullu(null);
                setDetailNoktaId(null);
              }}
              notify={(m) => notify(m, "success")}
              notifyError={notifyError}
            />
          )}
        </main>
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E2E7E2] bg-white/95 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-xl md:hidden"
        aria-label="Alt menü"
      >
        <div className="mx-auto flex max-w-lg justify-between">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => navigate(item.label)}
              aria-current={!detailNokta && activeTab === item.label ? "page" : undefined}
              className={`flex min-h-14 min-w-[62px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[10px] font-semibold transition-[color,background-color,scale] active:scale-[0.96] ${
                !detailNokta && activeTab === item.label
                  ? "bg-[#EEF5F0] text-[#2F7D4F]"
                  : "text-[#7A867F]"
              }`}
            >
              <Icon name={item.icon} />
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      <BakimModal
        hedef={bakimHedef}
        turler={turler}
        onClose={() => setBakimHedef(null)}
        onSuccess={async (mesaj) => {
          await verileriYukle();
          notify(mesaj, "success");
        }}
        onError={notifyError}
      />

      <YeniKayitModal
        tip={yeniKayitTipi}
        konumlar={konumlar}
        onClose={() => setYeniKayitTipi(null)}
        onCreated={async (mesaj) => {
          await verileriYukle();
          notify(mesaj, "success");
        }}
        onError={notifyError}
      />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
