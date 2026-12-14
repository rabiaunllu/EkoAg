import type { BakimHedef } from "../components/BakimModal";
import { CareCard } from "../components/CareCard";
import { EmptyState } from "../components/EmptyState";
import { Icon, type IconName } from "../components/Icon";
import { PageHeader } from "../components/PageHeader";
import { cardClass } from "../components/styles";
import type { Fidan, Gonullu, GonulluNobeti, MamaNoktasi } from "../types/ekoag";
import {
  bugunIsoTarih,
  goreceliZamanFormatla,
  hesaplaFidanDurumu,
  hesaplaNoktaDurumu,
  tarihAnahtari,
} from "../utils/durumHesapla";

export function DashboardPage({
  aktifGonullu,
  noktalar,
  gecikmisNoktalarListesi,
  fidanlar,
  nobetler,
  onBakimAc,
  onNoktaDetay,
  onNobetlereGit,
}: {
  aktifGonullu: Gonullu;
  noktalar: MamaNoktasi[];
  gecikmisNoktalarListesi?: MamaNoktasi[];
  fidanlar: Fidan[];
  nobetler: GonulluNobeti[];
  onBakimAc: (hedef: BakimHedef) => void;
  onNoktaDetay: (nokta: MamaNoktasi) => void;
  onNobetlereGit: () => void;
}) {
  const bugun = bugunIsoTarih();
  const bugunkuNobetlerim = nobetler.filter(
    (n) => n.GonulluID === aktifGonullu.GonulluID && tarihAnahtari(n.NobetTarihi) === bugun,
  );
  const bugunkuKonumIdler = new Set(bugunkuNobetlerim.map((n) => n.KonumID));

  const kaynakNoktalar = gecikmisNoktalarListesi ?? noktalar;
  const gecikmisNoktalar = kaynakNoktalar
    .filter((n) => n.AktifMi !== false)
    .map((n) => ({
      kind: "nokta" as const,
      veri: n,
      hesap: hesaplaNoktaDurumu(n),
    }))
    .filter((item) => item.hesap.durum === "Gecikmiş" || item.hesap.durum === "Hiç bakım yok");

  const gecikmisFidanlar = fidanlar
    .filter((f) => f.Durum === "Canlı")
    .map((f) => ({
      kind: "fidan" as const,
      veri: f,
      hesap: hesaplaFidanDurumu(f),
    }))
    .filter((item) => item.hesap.durum === "Gecikmiş");

  // A-6: Bugünkü nöbet konumundakiler öne alınır, ardından orana göre en gecikmiş en üstte
  const oncelikliListe = [...gecikmisNoktalar, ...gecikmisFidanlar].sort((a, b) => {
    const aNobet = bugunkuKonumIdler.has(a.veri.KonumID) ? 1 : 0;
    const bNobet = bugunkuKonumIdler.has(b.veri.KonumID) ? 1 : 0;
    if (aNobet !== bNobet) return bNobet - aNobet;
    return b.hesap.oran - a.hesap.oran;
  });

  const bugunEtiket = new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    weekday: "long",
  }).format(new Date());

  const bugunkuNobetSaati =
    bugunkuNobetlerim.length > 0 ? bugunkuNobetlerim[0].BaslangicSaati : "Yok";

  return (
    <>
      <PageHeader
        eyebrow={bugunEtiket}
        title="Bugün ilgilenilmesi gerekenler"
        description="En uzun süredir bakım bekleyen noktalardan başlayabilirsin."
      />
      <section className="grid gap-3 sm:grid-cols-3">
        {[
          {
            value: gecikmisNoktalar.length,
            label: "Gecikmiş nokta",
            icon: "bowl" as IconName,
            red: gecikmisNoktalar.length > 0,
          },
          {
            value: gecikmisFidanlar.length,
            label: "Gecikmiş fidan",
            icon: "leaf" as IconName,
            red: gecikmisFidanlar.length > 0,
          },
          {
            value: bugunkuNobetSaati,
            label: "Bugünkü nöbetim",
            icon: "calendar" as IconName,
            red: false,
          },
        ].map((item) => (
          <article key={item.label} className={`${cardClass} flex items-center gap-3 p-4`}>
            <div
              className={`flex size-11 items-center justify-center rounded-xl ${
                item.red ? "bg-[#FCEAEA] text-[#D64545]" : "bg-[#E8F3EC] text-[#2F7D4F]"
              }`}
            >
              <Icon name={item.icon} />
            </div>
            <div>
              <p className="text-xl font-bold tabular-nums">{item.value}</p>
              <p className="text-xs font-medium text-[#7A867F]">{item.label}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="mt-7">
        <h2 className="mb-3 text-lg font-semibold">Öncelikli bakım listesi</h2>
        {oncelikliListe.length === 0 ? (
          <EmptyState
            title="Tüm noktalar ve fidanlar güncel"
            description="Şu an gecikmiş bakım bekleyen bir nokta veya fidan bulunmuyor. Nöbet takvimini kontrol edebilirsin."
            actionLabel="Nöbet takvimine git"
            onAction={onNobetlereGit}
          />
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {oncelikliListe.map((item) => {
              const nobetBolgesinde = bugunkuKonumIdler.has(item.veri.KonumID);
              if (item.kind === "nokta") {
                return (
                  <CareCard
                    key={`nokta-${item.veri.NoktaID}`}
                    title={item.veri.NoktaAdi}
                    subtitle={`${item.veri.BolgeAdi ?? ""} · ${item.veri.Mahalle ?? ""}`}
                    meta={goreceliZamanFormatla(item.veri.SonBakimTarihi)}
                    status={item.hesap.durum}
                    icon="bowl"
                    badgeText={nobetBolgesinde ? "Nöbet bölgende" : undefined}
                    actionLabel="Doldurdum"
                    onOpen={() => onNoktaDetay(item.veri)}
                    onAction={() => onBakimAc({ tip: "nokta", veri: item.veri })}
                  />
                );
              }
              return (
                <CareCard
                  key={`fidan-${item.veri.FidanID}`}
                  title={`${item.veri.AgacTuru} · ${item.veri.FidanKodu}`}
                  subtitle={`${item.veri.BolgeAdi ?? ""} · ${item.veri.Mahalle ?? ""}`}
                  meta={goreceliZamanFormatla(
                    item.veri.SonBakimTarihi ?? item.veri.DikimTarihi,
                    "Dikimden beri sulanmadı",
                  )}
                  status={item.hesap.durum}
                  icon="leaf"
                  badgeText={nobetBolgesinde ? "Nöbet bölgende" : undefined}
                  actionLabel="Suladım"
                  onAction={() => onBakimAc({ tip: "fidan", veri: item.veri })}
                />
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
