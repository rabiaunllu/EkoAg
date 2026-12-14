import { useEffect, useMemo, useState } from "react";
import { ConfirmModal } from "../components/ConfirmModal";
import { Icon } from "../components/Icon";
import { PrimaryActionButton } from "../components/PrimaryActionButton";
import { StatusBadge } from "../components/StatusBadge";
import { cardClass, fieldClass } from "../components/styles";
import { ApiError, bakimApi, noktaApi } from "../services/api";
import type { BakimKaydi, BakimTuru, Gonullu, MamaNoktasi } from "../types/ekoag";
import {
  bakimDuzenlenebilirMi,
  filtreleBakimTurleri,
  goreceliZamanFormatla,
  hesaplaNoktaDurumu,
  tarihSaatFormatla,
} from "../utils/durumHesapla";

export function NoktaDetailPage({
  nokta,
  aktifGonullu,
  turler,
  gecmis,
  onBack,
  onRefresh,
  notify,
  notifyError,
}: {
  nokta: MamaNoktasi;
  aktifGonullu: Gonullu;
  turler: BakimTuru[];
  gecmis: BakimKaydi[];
  onBack: () => void;
  onRefresh: () => Promise<void>;
  notify: (m: string) => void;
  notifyError: (m: string) => void;
}) {
  const hesap = hesaplaNoktaDurumu(nokta);

  // B-2 & B-3: KapTuru'ne göre filtrelenmiş bakım türleri
  const uygunTurler = useMemo(
    () => filtreleBakimTurleri(turler, "Mama-Su", nokta.KapTuru),
    [turler, nokta.KapTuru],
  );

  const [seciliTurId, setSeciliTurId] = useState<number>(uygunTurler[0]?.BakimTurID ?? 0);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  // B-7: Tekrar bakım onayı
  const [b7Mesaj, setB7Mesaj] = useState<string | null>(null);
  const [b7BekleyenTurId, setB7BekleyenTurId] = useState<number | null>(null);

  // B-8: Düzenleme & Silme
  const [duzenlenenKayit, setDuzenlenenKayit] = useState<BakimKaydi | null>(null);
  const [duzenleAciklama, setDuzenleAciklama] = useState("");
  const [silinecekKayit, setSilinecekKayit] = useState<BakimKaydi | null>(null);

  // M-3: Pasife alma onayı
  const [pasifModalAcik, setPasifModalAcik] = useState(false);

  useEffect(() => {
    if (uygunTurler.length > 0 && !uygunTurler.some((t) => t.BakimTurID === seciliTurId)) {
      setSeciliTurId(uygunTurler[0].BakimTurID);
    }
  }, [uygunTurler, seciliTurId]);

  const [detayGecmis, setDetayGecmis] = useState<BakimKaydi[] | null>(null);

  useEffect(() => {
    let iptal = false;
    noktaApi
      .gecmis(nokta.NoktaID)
      .then((liste) => {
        if (!iptal) setDetayGecmis(liste);
      })
      .catch(() => {
        if (!iptal) setDetayGecmis(null);
      });
    return () => {
      iptal = true;
    };
  }, [nokta.NoktaID, gecmis]);

  const noktaGecmisi = useMemo(
    () => detayGecmis ?? gecmis.filter((k) => k.NoktaID === nokta.NoktaID),
    [detayGecmis, gecmis, nokta.NoktaID],
  );

  const bakimKaydet = async (turId: number, onay: boolean) => {
    setLoading(true);
    try {
      await bakimApi.ekle({
        noktaId: nokta.NoktaID,
        bakimTurId: turId,
        aciklama: note.trim() || undefined,
        onay,
      });
      setNote("");
      setB7Mesaj(null);
      setB7BekleyenTurId(null);
      await onRefresh();
      const tur = uygunTurler.find((t) => t.BakimTurID === turId);
      notify(`${tur?.TurAdi ?? "Bakım"} işlemi kaydedildi.`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409 && err.onayGerekli) {
        setB7BekleyenTurId(turId);
        setB7Mesaj(err.mesaj);
      } else {
        notifyError(err instanceof ApiError ? err.mesaj : "Bakım kaydedilemedi.");
      }
    } finally {
      setLoading(false);
    }
  };

  const kayitGuncelle = async () => {
    if (!duzenlenenKayit) return;
    setLoading(true);
    try {
      await bakimApi.guncelle(duzenlenenKayit.KayitID, { aciklama: duzenleAciklama });
      setDuzenlenenKayit(null);
      await onRefresh();
      notify("Bakım kaydı güncellendi.");
    } catch (err) {
      notifyError(err instanceof ApiError ? err.mesaj : "Kayıt güncellenemedi.");
    } finally {
      setLoading(false);
    }
  };

  const kayitSil = async () => {
    if (!silinecekKayit) return;
    setLoading(true);
    try {
      await bakimApi.sil(silinecekKayit.KayitID);
      setSilinecekKayit(null);
      await onRefresh();
      notify("Bakım kaydı silindi.");
    } catch (err) {
      notifyError(err instanceof ApiError ? err.mesaj : "Kayıt silinemedi.");
    } finally {
      setLoading(false);
    }
  };

  const noktayiPasifeAl = async () => {
    setLoading(true);
    try {
      await noktaApi.pasifeAl(nokta.NoktaID);
      setPasifModalAcik(false);
      await onRefresh();
      onBack();
      notify(`${nokta.NoktaAdi} pasife alındı.`);
    } catch (err) {
      notifyError(err instanceof ApiError ? err.mesaj : "Nokta pasife alınamadı.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={onBack}
        className="mb-5 inline-flex min-h-12 items-center gap-2 rounded-xl px-3 font-semibold text-[#2F7D4F] hover:bg-[#EAF3EC]"
      >
        <Icon name="back" />
        Noktalara dön
      </button>

      <section className={`${cardClass} overflow-hidden`}>
        <div className="bg-[#E8F3EC] p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#2F7D4F]">{nokta.KapTuru}</p>
              <h1 className="mt-1 text-2xl font-bold">{nokta.NoktaAdi}</h1>
              <p className="mt-2 text-sm text-[#65736B]">
                {nokta.BolgeAdi ?? ""} · {nokta.Mahalle ?? ""}, {nokta.Ilce ?? ""}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={hesap.durum} />
              <button
                type="button"
                onClick={() => setPasifModalAcik(true)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#E7C6C6] bg-white/80 px-3 text-xs font-semibold text-[#B52E2E] hover:bg-[#FCEAEA]"
              >
                <Icon name="trash" className="size-3.5" />
                Pasife Al
              </button>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-7">
          <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
            <div>
              <h2 className="font-semibold">Konum tarifi</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#65736B]">
                {nokta.AcikTarif || "Açık tarif girilmemiş."}
              </p>
              <p className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#D64545]">
                <Icon name="clock" className="size-4" />
                Son bakım: {goreceliZamanFormatla(nokta.SonBakimTarihi)}
              </p>
              <p className="mt-1 text-xs text-[#7A867F]">
                Bakım periyodu: {nokta.BakimPeriyoduSaat} saat
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#35493D]">
                Bakım türü <span className="font-normal text-[#7A867F]">({nokta.KapTuru})</span>
                <select
                  value={seciliTurId}
                  onChange={(e) => setSeciliTurId(Number(e.target.value))}
                  className={`${fieldClass} mt-2`}
                >
                  {uygunTurler.map((t) => (
                    <option key={t.BakimTurID} value={t.BakimTurID}>
                      {t.TurAdi}
                    </option>
                  ))}
                </select>
              </label>

              <label className="mt-3 block text-sm font-semibold text-[#35493D]">
                Bakım notu <span className="font-normal text-[#7A867F]">(isteğe bağlı)</span>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className={`${fieldClass} mt-2 min-h-24 py-3`}
                  placeholder="Gözlemini veya ihtiyacı yaz"
                />
              </label>

              <div className="mt-3 flex flex-wrap gap-3">
                <PrimaryActionButton
                  icon="check"
                  disabled={loading || !seciliTurId}
                  onClick={() => void bakimKaydet(seciliTurId, false)}
                  className="flex-1"
                >
                  {loading ? "Kaydediliyor..." : "Bakımı Kaydet"}
                </PrimaryActionButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-7">
        <h2 className="mb-3 text-lg font-semibold">Bakım geçmişi</h2>
        <div className={`${cardClass} p-5`}>
          {noktaGecmisi.length === 0 ? (
            <p className="text-sm text-[#65736B]">Bu nokta için henüz bakım kaydı bulunmuyor.</p>
          ) : (
            noktaGecmisi.map((item, i) => {
              // B-8: Yalnızca giren gönüllü ve 24 saat içinde düzenle/sil aktif
              const duzenlenebilir = bakimDuzenlenebilirMi(item, aktifGonullu.GonulluID);
              const duzenleniyor = duzenlenenKayit?.KayitID === item.KayitID;

              return (
                <div key={item.KayitID} className="relative flex gap-4 pb-6 last:pb-0">
                  <div className="relative z-10 mt-1 size-3 shrink-0 rounded-full bg-[#2F7D4F] ring-4 ring-[#E8F3EC]" />
                  {i < noktaGecmisi.length - 1 && (
                    <div className="absolute left-[5px] top-4 h-full w-px bg-[#DDE5DF]" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold">{item.TurAdi ?? "Bakım"}</p>
                        <p className="mt-1 text-sm text-[#65736B]">
                          {item.GonulluAdSoyad ?? `Gönüllü #${item.GonulluID}`} ·{" "}
                          {tarihSaatFormatla(item.IslemTarihi)}
                        </p>
                      </div>
                      {duzenlenebilir && !duzenleniyor && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setDuzenlenenKayit(item);
                              setDuzenleAciklama(item.Aciklama ?? "");
                            }}
                            className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-[#2F7D4F] hover:bg-[#EAF3EC]"
                          >
                            <Icon name="edit" className="size-3.5" />
                            Düzenle
                          </button>
                          <button
                            type="button"
                            onClick={() => setSilinecekKayit(item)}
                            className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-[#B52E2E] hover:bg-[#FCEAEA]"
                          >
                            <Icon name="trash" className="size-3.5" />
                            Sil
                          </button>
                        </div>
                      )}
                    </div>

                    {duzenleniyor ? (
                      <div className="mt-2 space-y-2">
                        <textarea
                          value={duzenleAciklama}
                          onChange={(e) => setDuzenleAciklama(e.target.value)}
                          className={`${fieldClass} min-h-20 py-2`}
                          placeholder="Bakım notu"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={loading}
                            onClick={() => void kayitGuncelle()}
                            className="min-h-9 rounded-lg bg-[#2F7D4F] px-3 text-xs font-semibold text-white hover:bg-[#286B44]"
                          >
                            Kaydet
                          </button>
                          <button
                            type="button"
                            onClick={() => setDuzenlenenKayit(null)}
                            className="min-h-9 rounded-lg border border-[#DCE3DD] px-3 text-xs font-semibold text-[#35493D]"
                          >
                            İptal
                          </button>
                        </div>
                      </div>
                    ) : (
                      item.Aciklama && (
                        <p className="mt-2 rounded-lg bg-[#F7F8F5] px-3 py-2 text-sm text-[#65736B]">
                          {item.Aciklama}
                        </p>
                      )
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      <ConfirmModal
        open={Boolean(b7Mesaj)}
        title="Tekrar bakım uyarısı"
        message={b7Mesaj ?? ""}
        confirmLabel="Yine de kaydet"
        cancelLabel="Vazgeç"
        loading={loading}
        onConfirm={() => {
          if (b7BekleyenTurId !== null) void bakimKaydet(b7BekleyenTurId, true);
        }}
        onCancel={() => {
          setB7Mesaj(null);
          setB7BekleyenTurId(null);
        }}
      />

      <ConfirmModal
        open={Boolean(silinecekKayit)}
        title="Bakım kaydını sil"
        message="Bu bakım kaydını silmek istediğinize emin misiniz? Noktanın son bakım tarihi önceki kayda göre yeniden hesaplanacaktır."
        confirmLabel="Evet, sil"
        cancelLabel="Vazgeç"
        danger
        loading={loading}
        onConfirm={() => void kayitSil()}
        onCancel={() => setSilinecekKayit(null)}
      />

      <ConfirmModal
        open={pasifModalAcik}
        title="Mama noktasını pasife al"
        message={`"${nokta.NoktaAdi}" noktasını pasife almak istediğinize emin misiniz? Pasif noktalara yeni bakım kaydı girilemez ve gecikmiş listesinde görünmez.`}
        confirmLabel="Evet, pasife al"
        cancelLabel="Vazgeç"
        danger
        loading={loading}
        onConfirm={() => void noktayiPasifeAl()}
        onCancel={() => setPasifModalAcik(false)}
      />
    </>
  );
}
