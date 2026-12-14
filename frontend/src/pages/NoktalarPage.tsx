import { useMemo, useState } from "react";
import type { BakimHedef } from "../components/BakimModal";
import { CareCard } from "../components/CareCard";
import { EmptyState } from "../components/EmptyState";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/PageHeader";
import { PrimaryActionButton } from "../components/PrimaryActionButton";
import { cardClass, fieldClass } from "../components/styles";
import type { KapTuru, MamaNoktasi } from "../types/ekoag";
import { goreceliZamanFormatla, hesaplaNoktaDurumu } from "../utils/durumHesapla";

function Filter({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <label className="text-xs font-semibold text-[#65736B]">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${fieldClass} mt-1.5`}
      >
        <option value="">Tümü</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

export function NoktalarPage({
  noktalar,
  onOpenDetail,
  onBakimAc,
  onYeniNokta,
  onYeniKonum,
}: {
  noktalar: MamaNoktasi[];
  onOpenDetail: (n: MamaNoktasi) => void;
  onBakimAc: (hedef: BakimHedef) => void;
  onYeniNokta: () => void;
  onYeniKonum?: () => void;
}) {
  const [search, setSearch] = useState("");
  const [ilce, setIlce] = useState("");
  const [mahalle, setMahalle] = useState("");
  const [kap, setKap] = useState<"" | KapTuru>("");

  const ilceler = useMemo(
    () => Array.from(new Set(noktalar.map((n) => n.Ilce).filter(Boolean) as string[])).sort(),
    [noktalar],
  );
  const mahalleler = useMemo(
    () => Array.from(new Set(noktalar.map((n) => n.Mahalle).filter(Boolean) as string[])).sort(),
    [noktalar],
  );

  const list = noktalar.filter(
    (n) =>
      n.AktifMi &&
      `${n.NoktaAdi} ${n.BolgeAdi ?? ""}`
        .toLocaleLowerCase("tr")
        .includes(search.toLocaleLowerCase("tr")) &&
      (!ilce || n.Ilce === ilce) &&
      (!mahalle || n.Mahalle === mahalle) &&
      (!kap || n.KapTuru === kap),
  );

  return (
    <>
      <PageHeader
        eyebrow="Beslenme ağı"
        title="Bakım noktaları"
        description="Yakınındaki mama ve su noktalarını bul, son durumlarını takip et."
      />
      <section className={`${cardClass} mb-5 p-4`}>
        <label className="relative block">
          <span className="sr-only">Nokta ara</span>
          <Icon name="search" className="absolute left-3.5 top-3.5 size-5 text-[#7A867F]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`${fieldClass} pl-11`}
            placeholder="Nokta veya bölge ara"
          />
        </label>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <Filter label="İlçe" value={ilce} onChange={setIlce} options={ilceler} />
          <Filter label="Mahalle / Kampüs" value={mahalle} onChange={setMahalle} options={mahalleler} />
          <Filter
            label="Kap Türü"
            value={kap}
            onChange={(v) => setKap(v as "" | KapTuru)}
            options={["Mama Kabı", "Su Kabı", "İkili İstasyon"]}
          />
        </div>
      </section>

      <div className="grid gap-3 lg:grid-cols-2">
        {list.map((n) => {
          const hesap = hesaplaNoktaDurumu(n);
          return (
            <CareCard
              key={n.NoktaID}
              title={n.NoktaAdi}
              subtitle={`${n.BolgeAdi ?? ""} · ${n.Mahalle ?? ""}, ${n.Ilce ?? ""}`}
              meta={goreceliZamanFormatla(n.SonBakimTarihi)}
              status={hesap.durum}
              icon="bowl"
              badgeText={n.KapTuru}
              actionLabel="Doldurdum"
              onOpen={() => onOpenDetail(n)}
              onAction={() => onBakimAc({ tip: "nokta", veri: n })}
            />
          );
        })}
      </div>

      {!list.length && (
        <EmptyState
          title="Eşleşen nokta bulunamadı"
          description="Arama sözcüğünü veya seçili filtreleri değiştirerek tekrar deneyebilirsin."
          actionLabel="Filtreleri temizle"
          onAction={() => {
            setSearch("");
            setIlce("");
            setMahalle("");
            setKap("");
          }}
        />
      )}

      <div className="fixed bottom-24 right-4 z-20 flex items-center gap-2 md:bottom-6 md:right-6">
        {onYeniKonum && (
          <button
            type="button"
            onClick={onYeniKonum}
            className="min-h-12 rounded-2xl border border-[#DCE3DD] bg-white px-4 text-sm font-semibold text-[#2F7D4F] shadow-sm hover:bg-[#F7F8F5]"
          >
            + Konum Ekle
          </button>
        )}
        <PrimaryActionButton onClick={onYeniNokta}>Nokta Ekle</PrimaryActionButton>
      </div>
    </>
  );
}
