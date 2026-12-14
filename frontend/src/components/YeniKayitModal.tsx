import { useEffect, useState, type FormEvent } from "react";
import { ApiError, fidanApi, konumApi, noktaApi } from "../services/api";
import type { KapTuru, Konum } from "../types/ekoag";
import { bugunIsoTarih } from "../utils/durumHesapla";
import { Field } from "./Field";
import { Icon } from "./Icon";
import { PrimaryActionButton } from "./PrimaryActionButton";
import { cardClass, fieldClass } from "./styles";

export type KayitTipi = "nokta" | "fidan" | "konum";

export function YeniKayitModal({
  tip,
  konumlar,
  onClose,
  onCreated,
  onError,
}: {
  tip: KayitTipi | null;
  konumlar: Konum[];
  onClose: () => void;
  onCreated: (mesaj: string) => Promise<void>;
  onError: (mesaj: string) => void;
}) {
  const [aktifTip, setAktifTip] = useState<KayitTipi>(tip ?? "nokta");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (tip) setAktifTip(tip);
  }, [tip]);

  // Konum formu
  const [ilce, setIlce] = useState("");
  const [mahalle, setMahalle] = useState("");
  const [bolgeAdi, setBolgeAdi] = useState("");
  const [acikTarif, setAcikTarif] = useState("");

  // Nokta formu
  const [konumId, setKonumId] = useState<number>(konumlar[0]?.KonumID ?? 1);
  const [yeniKonumModu, setYeniKonumModu] = useState(false);
  const [noktaAdi, setNoktaAdi] = useState("");
  const [kapTuru, setKapTuru] = useState<KapTuru>("İkili İstasyon");
  const [bakimPeriyoduSaat, setBakimPeriyoduSaat] = useState("24");

  // Fidan formu
  const [fidanKodu, setFidanKodu] = useState("");
  const [agacTuru, setAgacTuru] = useState("");
  const [dikimTarihi, setDikimTarihi] = useState(bugunIsoTarih());
  const [sulamaPeriyoduGun, setSulamaPeriyoduGun] = useState("3");

  if (!tip) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (aktifTip === "konum") {
        const yeniKonum = await konumApi.ekle({
          ilce,
          mahalle,
          bolgeAdi,
          acikTarif,
        });
        setKonumId(yeniKonum.KonumID);
        await onCreated(`${yeniKonum.BolgeAdi} konumu eklendi.`);
        onClose();
        return;
      }

      if (aktifTip === "nokta") {
        const yeniNokta = await noktaApi.ekle({
          konumId,
          noktaAdi,
          kapTuru,
          bakimPeriyoduSaat: Number(bakimPeriyoduSaat) || 24,
        });
        await onCreated(`${yeniNokta.NoktaAdi} eklendi.`);
        onClose();
        return;
      }

      let hedefKonumId = konumId;
      if (yeniKonumModu) {
        const olusanKonum = await konumApi.ekle({ ilce, mahalle, bolgeAdi, acikTarif });
        hedefKonumId = olusanKonum.KonumID;
      }

      const yeniFidan = await fidanApi.ekle({
        konumId: hedefKonumId,
        fidanKodu,
        agacTuru,
        dikimTarihi,
        sulamaPeriyoduGun: Number(sulamaPeriyoduGun) || 3,
      });
      await onCreated(`${yeniFidan.FidanKodu} fidanı eklendi.`);
      onClose();
    } catch (err) {
      onError(err instanceof ApiError ? err.mesaj : "Kayıt eklenemedi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#183025]/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className={`${cardClass} max-h-[90vh] w-full max-w-lg overflow-y-auto p-6`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#2F7D4F]">Yeni kayıt</p>
            <h2 className="mt-1 text-lg font-bold text-[#183025]">
              {aktifTip === "nokta"
                ? "Mama / Su Noktası Ekle"
                : aktifTip === "fidan"
                  ? "Fidan Ekle"
                  : "Yeni Konum Ekle"}
            </h2>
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

        <div className="mt-4 grid grid-cols-3 rounded-xl bg-[#F0F3EF] p-1">
          {(
            [
              { id: "nokta", label: "Nokta" },
              { id: "fidan", label: "Fidan" },
              { id: "konum", label: "Konum" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setAktifTip(item.id)}
              className={`min-h-10 rounded-lg text-xs font-semibold transition-colors ${
                aktifTip === item.id
                  ? "bg-white text-[#2F7D4F] shadow-xs"
                  : "text-[#6C7971]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {aktifTip === "konum" ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="İlçe"
                  name="ilce"
                  value={ilce}
                  onChange={setIlce}
                  placeholder="Beşiktaş"
                />
                <Field
                  label="Mahalle / Kampüs"
                  name="mahalle"
                  value={mahalle}
                  onChange={setMahalle}
                  placeholder="Yıldız Kampüsü"
                />
              </div>
              <Field
                label="Bölge adı"
                name="bolgeAdi"
                value={bolgeAdi}
                onChange={setBolgeAdi}
                placeholder="Orta Bahçe"
              />
              <label className="block text-sm font-semibold text-[#35493D]">
                Açık tarif <span className="font-normal text-[#7A867F]">(isteğe bağlı)</span>
                <textarea
                  value={acikTarif}
                  onChange={(e) => setAcikTarif(e.target.value)}
                  className={`${fieldClass} mt-2 min-h-20 py-3`}
                  placeholder="Ana binanın arkasındaki çınar ağaçlarının yanı"
                />
              </label>
            </>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#35493D]">Konum</span>
                <button
                  type="button"
                  onClick={() => setYeniKonumModu((v) => !v)}
                  className="text-xs font-semibold text-[#2F7D4F] hover:underline"
                >
                  {yeniKonumModu ? "Listeden seç" : "+ Yeni konum gir"}
                </button>
              </div>
              {yeniKonumModu ? (
                <div className="grid gap-3 rounded-xl border border-[#E2E8E4] bg-[#F7F9F7] p-3">
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="İlçe" name="ilce" value={ilce} onChange={setIlce} placeholder="Maltepe" required />
                    <Field label="Mahalle" name="mahalle" value={mahalle} onChange={setMahalle} placeholder="Başıbüyük" required />
                  </div>
                  <Field label="Bölge adı" name="bolgeAdi" value={bolgeAdi} onChange={setBolgeAdi} placeholder="Teknoloji Fakültesi Önü" required />
                </div>
              ) : (
                <select
                  value={konumId}
                  onChange={(e) => setKonumId(Number(e.target.value))}
                  className={fieldClass}
                  required
                >
                  {konumlar.map((k) => (
                    <option key={k.KonumID} value={k.KonumID}>
                      {k.BolgeAdi} ({k.Mahalle}, {k.Ilce})
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {aktifTip === "nokta" && (
            <>
              <Field
                label="Nokta adı"
                name="noktaAdi"
                value={noktaAdi}
                onChange={setNoktaAdi}
                placeholder="Örn: Kütüphane Önü İstasyonu"
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-semibold text-[#35493D]">
                  Kap türü
                  <select
                    value={kapTuru}
                    onChange={(e) => setKapTuru(e.target.value as KapTuru)}
                    className={`${fieldClass} mt-2`}
                  >
                    <option value="Mama Kabı">Mama Kabı</option>
                    <option value="Su Kabı">Su Kabı</option>
                    <option value="İkili İstasyon">İkili İstasyon</option>
                  </select>
                </label>
                <Field
                  label="Bakım periyodu (saat)"
                  name="bakimPeriyoduSaat"
                  type="number"
                  min={1}
                  value={bakimPeriyoduSaat}
                  onChange={setBakimPeriyoduSaat}
                />
              </div>
            </>
          )}

          {aktifTip === "fidan" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Fidan kodu"
                  name="fidanKodu"
                  value={fidanKodu}
                  onChange={setFidanKodu}
                  placeholder="FDN-YLDZ-04"
                />
                <Field
                  label="Ağaç türü"
                  name="agacTuru"
                  value={agacTuru}
                  onChange={setAgacTuru}
                  placeholder="Erguvan"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Dikim tarihi"
                  name="dikimTarihi"
                  type="date"
                  max={bugunIsoTarih()}
                  value={dikimTarihi}
                  onChange={setDikimTarihi}
                />
                <Field
                  label="Sulama periyodu (gün)"
                  name="sulamaPeriyoduGun"
                  type="number"
                  min={1}
                  value={sulamaPeriyoduGun}
                  onChange={setSulamaPeriyoduGun}
                />
              </div>
            </>
          )}

          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="min-h-12 rounded-xl border border-[#DCE3DD] bg-white px-5 text-sm font-semibold text-[#35493D] hover:bg-[#F7F8F5]"
            >
              İptal
            </button>
            <PrimaryActionButton type="submit" icon="plus" disabled={loading}>
              {loading ? "Ekleniyor..." : "Kaydet"}
            </PrimaryActionButton>
          </div>
        </form>
      </div>
    </div>
  );
}
