import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ApiError, bakimApi } from "../services/api";
import type { BakimTuru, Fidan, MamaNoktasi } from "../types/ekoag";
import { filtreleBakimTurleri } from "../utils/durumHesapla";
import { ConfirmModal } from "./ConfirmModal";
import { Icon } from "./Icon";
import { PrimaryActionButton } from "./PrimaryActionButton";
import { cardClass, fieldClass } from "./styles";

export type BakimHedef =
  | { tip: "nokta"; veri: MamaNoktasi }
  | { tip: "fidan"; veri: Fidan };

export function BakimModal({
  hedef,
  turler,
  onClose,
  onSuccess,
  onError,
}: {
  hedef: BakimHedef | null;
  turler: BakimTuru[];
  onClose: () => void;
  onSuccess: (mesaj: string) => Promise<void>;
  onError: (mesaj: string) => void;
}) {
  // B-2 & B-3: Hedefin kategorisine ve kap türüne göre bakım türlerini filtrele
  const uygunTurler = useMemo(() => {
    if (!hedef) return [];
    if (hedef.tip === "nokta") {
      return filtreleBakimTurleri(turler, "Mama-Su", hedef.veri.KapTuru);
    }
    return filtreleBakimTurleri(turler, "Fidan");
  }, [hedef, turler]);

  const [bakimTurId, setBakimTurId] = useState<number>(0);
  const [aciklama, setAciklama] = useState("");
  const [loading, setLoading] = useState(false);
  const [b7OnayMesaji, setB7OnayMesaji] = useState<string | null>(null);

  useEffect(() => {
    if (uygunTurler.length > 0) {
      setBakimTurId(uygunTurler[0].BakimTurID);
    }
    setAciklama("");
    setB7OnayMesaji(null);
  }, [hedef, uygunTurler]);

  if (!hedef) return null;

  const baslik =
    hedef.tip === "nokta"
      ? hedef.veri.NoktaAdi
      : `${hedef.veri.AgacTuru} · ${hedef.veri.FidanKodu}`;

  const altBaslik =
    hedef.tip === "nokta"
      ? `${hedef.veri.KapTuru} · ${hedef.veri.BolgeAdi ?? ""}`
      : `${hedef.veri.BolgeAdi ?? ""} · ${hedef.veri.Mahalle ?? ""}`;

  const gonder = async (onay: boolean) => {
    if (!bakimTurId) return;
    setLoading(true);
    try {
      await bakimApi.ekle({
        noktaId: hedef.tip === "nokta" ? hedef.veri.NoktaID : undefined,
        fidanId: hedef.tip === "fidan" ? hedef.veri.FidanID : undefined,
        bakimTurId,
        aciklama: aciklama.trim() || undefined,
        onay,
      });
      setB7OnayMesaji(null);
      await onSuccess(`${baslik} için bakım kaydedildi.`);
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.status === 409 && err.onayGerekli) {
        // B-7: Tekrar bakım uyarısı — kullanıcıya onay sor
        setB7OnayMesaji(err.mesaj);
      } else if (err instanceof ApiError) {
        onError(err.mesaj);
      } else {
        onError("Bakım kaydedilemedi.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void gonder(false);
  };

  return (
    <>
      <div
        className="fixed inset-0 z-40 flex items-center justify-center bg-[#183025]/45 p-4 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
      >
        <div className={`${cardClass} w-full max-w-md p-6`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#2F7D4F]">Bakım kaydı ekle</p>
              <h2 className="mt-1 text-lg font-bold text-[#183025]">{baslik}</h2>
              <p className="mt-0.5 text-sm text-[#65736B]">{altBaslik}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex size-10 items-center justify-center rounded-xl text-[#65736B] hover:bg-[#F0F3EF]"
              aria-label="Kapat"
            >
              <Icon name="close" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <label className="block text-sm font-semibold text-[#35493D]">
              Bakım türü
              <select
                value={bakimTurId}
                onChange={(e) => setBakimTurId(Number(e.target.value))}
                className={`${fieldClass} mt-2`}
                required
              >
                {uygunTurler.map((t) => (
                  <option key={t.BakimTurID} value={t.BakimTurID}>
                    {t.TurAdi}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-semibold text-[#35493D]">
              Bakım notu <span className="font-normal text-[#7A867F]">(isteğe bağlı)</span>
              <textarea
                value={aciklama}
                onChange={(e) => setAciklama(e.target.value)}
                className={`${fieldClass} mt-2 min-h-24 py-3`}
                placeholder="Gözlemini veya ihtiyacı yaz"
              />
            </label>

            <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className="min-h-12 rounded-xl border border-[#DCE3DD] bg-white px-5 text-sm font-semibold text-[#35493D] hover:bg-[#F7F8F5]"
              >
                İptal
              </button>
              <PrimaryActionButton type="submit" icon="check" disabled={loading}>
                {loading ? "Kaydediliyor..." : "Kaydet"}
              </PrimaryActionButton>
            </div>
          </form>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(b7OnayMesaji)}
        title="Tekrar bakım uyarısı"
        message={b7OnayMesaji ?? ""}
        confirmLabel="Yine de kaydet"
        cancelLabel="Vazgeç"
        loading={loading}
        onConfirm={() => void gonder(true)}
        onCancel={() => setB7OnayMesaji(null)}
      />
    </>
  );
}
