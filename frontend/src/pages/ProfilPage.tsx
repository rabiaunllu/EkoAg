import { useState } from "react";
import { ConfirmModal } from "../components/ConfirmModal";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/PageHeader";
import { cardClass } from "../components/styles";
import { ApiError, bakimApi, nobetApi } from "../services/api";
import type { BakimKaydi, Gonullu, GonulluNobeti } from "../types/ekoag";
import {
  bakimDuzenlenebilirMi,
  nobetIptalEdilebilirMi,
  saatDakikaSayisi,
  tarihFormatla,
  tarihSaatFormatla,
} from "../utils/durumHesapla";

export function ProfilPage({
  aktifGonullu,
  nobetler,
  bakimKayitlari,
  onRefresh,
  onLogout,
  notify,
  notifyError,
}: {
  aktifGonullu: Gonullu;
  nobetler: GonulluNobeti[];
  bakimKayitlari: BakimKaydi[];
  onRefresh: () => Promise<void>;
  onLogout: () => void;
  notify: (m: string) => void;
  notifyError: (m: string) => void;
}) {
  const [silinecekKayit, setSilinecekKayit] = useState<BakimKaydi | null>(null);
  const [loading, setLoading] = useState(false);

  const benimNobetlerim = (Array.isArray(nobetler) ? nobetler : []).filter((n) => n?.GonulluID === aktifGonullu?.GonulluID);
  const benimBakimlarim = (Array.isArray(bakimKayitlari) ? bakimKayitlari : []).filter((k) => k?.GonulluID === aktifGonullu?.GonulluID);

  const toplamDakika = benimNobetlerim.reduce((acc, n) => {
    const fark = saatDakikaSayisi(n.BitisSaati) - saatDakikaSayisi(n.BaslangicSaati);
    return acc + Math.max(0, fark);
  }, 0);
  const gonulluSaati = Math.round((toplamDakika / 60) * 10) / 10;

  const basHarfler = `${aktifGonullu?.Ad?.charAt(0) ?? "?"}${aktifGonullu?.Soyad?.charAt(0) ?? ""}`.toUpperCase();

  const nobetIptal = async (nobetId: number) => {
    try {
      await nobetApi.iptal(nobetId);
      await onRefresh();
      notify("Nöbet iptal edildi.");
    } catch (err) {
      notifyError(err instanceof ApiError ? err.mesaj : "Nöbet iptal edilemedi.");
    }
  };

  const bakimSil = async () => {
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

  return (
    <>
      <PageHeader
        eyebrow="Gönüllü profili"
        title="Profilim"
        description="Katkılarını ve yaklaşan görevlerini tek yerde gör."
        action={
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-4 font-semibold text-[#D64545] shadow-[0_0_0_1px_rgba(214,69,69,.18)] hover:bg-[#FCEAEA]"
          >
            <Icon name="logout" />
            Çıkış yap
          </button>
        }
      />

      <section className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
        <article className={`${cardClass} p-6 text-center`}>
          <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-[#DDEDE2] text-2xl font-bold text-[#2F7D4F]">
            {basHarfler}
          </div>
          <h2 className="mt-4 text-lg font-semibold">
            {aktifGonullu.Ad} {aktifGonullu.Soyad}
          </h2>
          <p className="mt-1 text-sm text-[#65736B]">{aktifGonullu.Eposta}</p>
          <p className="mt-1 text-sm text-[#65736B]">{aktifGonullu.Telefon}</p>
          <span className="mt-4 inline-flex rounded-full bg-[#E8F3EC] px-3 py-1.5 text-xs font-semibold text-[#256640]">
            Aktif Gönüllü
          </span>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#F7F8F5] p-3">
              <p className="text-xl font-bold">{benimBakimlarim.length}</p>
              <p className="text-xs text-[#7A867F]">Bakım kaydı</p>
            </div>
            <div className="rounded-xl bg-[#F7F8F5] p-3">
              <p className="text-xl font-bold">{gonulluSaati}</p>
              <p className="text-xs text-[#7A867F]">Planlı nöbet saati</p>
            </div>
          </div>
        </article>

        <div className="space-y-6">
          <div>
            <h2 className="mb-3 text-lg font-semibold">Nöbetlerim</h2>
            {benimNobetlerim.length === 0 ? (
              <div className={`${cardClass} p-4 text-sm text-[#65736B]`}>
                Henüz kayıtlı nöbetiniz bulunmuyor.
              </div>
            ) : (
              <div className="space-y-2.5">
                {benimNobetlerim.map((n) => {
                  const iptalEdilebilir = nobetIptalEdilebilirMi(n, aktifGonullu.GonulluID);
                  return (
                    <article
                      key={n.NobetID}
                      className={`${cardClass} flex items-center justify-between gap-4 p-4`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-[#EAF3EC] text-[#2F7D4F]">
                          <Icon name="calendar" />
                        </div>
                        <div>
                          <p className="font-semibold">
                            {n.BolgeAdi ?? `Konum #${n.KonumID}`}
                          </p>
                          <p className="mt-1 text-sm text-[#65736B]">
                            {tarihFormatla(n.NobetTarihi)} · {n.BaslangicSaati}–{n.BitisSaati}
                          </p>
                        </div>
                      </div>
                      {iptalEdilebilir && (
                        <button
                          type="button"
                          onClick={() => void nobetIptal(n.NobetID)}
                          className="min-h-10 rounded-xl px-3 text-xs font-semibold text-[#B52E2E] hover:bg-[#FCEAEA]"
                        >
                          İptal et
                        </button>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <h2 className="mb-3 text-lg font-semibold">Son bakım kayıtlarım</h2>
            <div className={`${cardClass} divide-y divide-[#EDF0EC] px-5`}>
              {benimBakimlarim.length === 0 ? (
                <p className="py-4 text-sm text-[#65736B]">Henüz bakım kaydınız bulunmuyor.</p>
              ) : (
                benimBakimlarim.slice(0, 5).map((b) => {
                  const silinebilir = bakimDuzenlenebilirMi(b, aktifGonullu.GonulluID);
                  return (
                    <div key={b.KayitID} className="flex items-center justify-between gap-3 py-4">
                      <div className="flex items-center gap-3">
                        <Icon name="check" className="size-5 text-[#2F7D4F]" />
                        <div>
                          <p className="text-sm font-semibold">
                            {b.TurAdi ?? "Bakım"} · {b.HedefAdi ?? ""}
                          </p>
                          <p className="mt-1 text-xs text-[#7A867F]">
                            {tarihSaatFormatla(b.IslemTarihi)}
                          </p>
                        </div>
                      </div>
                      {silinebilir && (
                        <button
                          type="button"
                          onClick={() => setSilinecekKayit(b)}
                          className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-[#B52E2E] hover:bg-[#FCEAEA]"
                        >
                          <Icon name="trash" className="size-3.5" />
                          Sil
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>

      <ConfirmModal
        open={Boolean(silinecekKayit)}
        title="Bakım kaydını sil"
        message="Bu bakım kaydını silmek istediğinize emin misiniz?"
        confirmLabel="Evet, sil"
        cancelLabel="Vazgeç"
        danger
        loading={loading}
        onConfirm={() => void bakimSil()}
        onCancel={() => setSilinecekKayit(null)}
      />
    </>
  );
}
