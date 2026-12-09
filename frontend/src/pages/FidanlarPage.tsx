import type { BakimHedef } from "../components/BakimModal";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/PageHeader";
import { PrimaryActionButton } from "../components/PrimaryActionButton";
import { StatusBadge } from "../components/StatusBadge";
import { cardClass } from "../components/styles";
import type { Fidan } from "../types/ekoag";
import {
  goreceliZamanFormatla,
  hesaplaFidanDurumu,
  tarihFormatla,
} from "../utils/durumHesapla";

export function FidanlarPage({
  fidanlar,
  onBakimAc,
  onYeniFidan,
}: {
  fidanlar: Fidan[];
  onBakimAc: (hedef: BakimHedef) => void;
  onYeniFidan: () => void;
}) {
  return (
    <>
      <PageHeader
        eyebrow="Yeşeren ağ"
        title="Fidanlar"
        description="Fidanların sulama ve yaşam durumunu düzenli olarak takip et."
        action={<PrimaryActionButton onClick={onYeniFidan}>Fidan Ekle</PrimaryActionButton>}
      />
      <div className="grid gap-3 lg:grid-cols-2">
        {fidanlar.map((f) => {
          const hesap = hesaplaFidanDurumu(f);
          const bakimYapilabilir = f.Durum === "Canlı";
          return (
            <article key={f.FidanID} className={`${cardClass} p-5`}>
              <div className="flex items-start gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF3EC] text-[#2F7D4F]">
                  <Icon name="leaf" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-[#2F7D4F]">{f.FidanKodu}</p>
                      <h2 className="mt-1 font-semibold">{f.AgacTuru}</h2>
                      <p className="mt-1 text-sm text-[#65736B]">
                        {f.BolgeAdi ?? ""} · {f.Mahalle ?? ""}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      {bakimYapilabilir && <StatusBadge status={hesap.durum} />}
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          f.Durum === "Canlı"
                            ? "bg-[#E8F3EC] text-[#256640]"
                            : f.Durum === "Kurudu"
                              ? "bg-[#FCEAEA] text-[#B52E2E]"
                              : "bg-[#ECEFED] text-[#5F6B64]"
                        }`}
                      >
                        {f.Durum}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#F7F8F5] p-3 text-xs">
                    <div>
                      <span className="text-[#7A867F]">Dikim tarihi</span>
                      <p className="mt-1 font-semibold">{tarihFormatla(f.DikimTarihi)}</p>
                    </div>
                    <div>
                      <span className="text-[#7A867F]">Son sulama</span>
                      <p className="mt-1 font-semibold">
                        {goreceliZamanFormatla(f.SonBakimTarihi, "Dikimden beri yok")}
                      </p>
                    </div>
                  </div>
                  <PrimaryActionButton
                    disabled={!bakimYapilabilir}
                    icon="water"
                    onClick={() => onBakimAc({ tip: "fidan", veri: f })}
                    className="mt-4 w-full"
                  >
                    {bakimYapilabilir ? "Suladım" : `${f.Durum} (Bakım girilemez)`}
                  </PrimaryActionButton>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
