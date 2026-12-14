import { useMemo, useState, type FormEvent } from "react";
import { Field } from "../components/Field";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/PageHeader";
import { PrimaryActionButton } from "../components/PrimaryActionButton";
import { cardClass, fieldClass } from "../components/styles";
import { ApiError, nobetApi } from "../services/api";
import type { Gonullu, GonulluNobeti, Konum } from "../types/ekoag";
import {
  bugunIsoTarih,
  nobetIptalEdilebilirMi,
  saatDakikaSayisi,
  saatlerCakisiyorMu,
  tarihAnahtari,
} from "../utils/durumHesapla";

function haftaGunleriOlustur(baslangic: Date): { tarih: string; etiket: string; bugunMu: boolean }[] {
  const bugunStr = bugunIsoTarih();
  const gun = baslangic.getDay();
  const pazartesiFark = gun === 0 ? -6 : 1 - gun;
  const pazartesi = new Date(baslangic);
  pazartesi.setDate(baslangic.getDate() + pazartesiFark);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(pazartesi);
    d.setDate(pazartesi.getDate() + i);
    const tarih = bugunIsoTarih(d);
    const kisaGun = new Intl.DateTimeFormat("tr-TR", { weekday: "short" }).format(d);
    const etiket = `${kisaGun.charAt(0).toUpperCase() + kisaGun.slice(1)} ${d.getDate()}`;
    return { tarih, etiket, bugunMu: tarih === bugunStr };
  });
}

export function NobetlerPage({
  aktifGonullu,
  konumlar,
  nobetler,
  onRefresh,
  notify,
  notifyError,
}: {
  aktifGonullu: Gonullu;
  konumlar: Konum[];
  nobetler: GonulluNobeti[];
  onRefresh: () => Promise<void>;
  notify: (m: string) => void;
  notifyError: (m: string) => void;
}) {
  const bugun = bugunIsoTarih();
  const [form, setForm] = useState({
    konumId: konumlar[0]?.KonumID ?? 1,
    tarih: bugun,
    baslangic: "09:00",
    bitis: "10:00",
  });
  const [loading, setLoading] = useState(false);
  const [sunucuHatasi, setSunucuHatasi] = useState<string | null>(null);
  const [n4UyariBanner, setN4UyariBanner] = useState<string | null>(null);

  const days = useMemo(() => haftaGunleriOlustur(new Date()), []);

  const saatHatasi =
    saatDakikaSayisi(form.bitis) <= saatDakikaSayisi(form.baslangic)
      ? "Bitiş saati başlangıçtan sonra olmalı"
      : null;

  const gecmisTarihHatasi = form.tarih < bugun ? "Geçmiş tarihe nöbet eklenemez" : null;

  // N-3: Kendi nöbetiyle çakışma önizlemesi
  const ownOverlap = nobetler.some(
    (n) =>
      n.GonulluID === aktifGonullu.GonulluID &&
      tarihAnahtari(n.NobetTarihi) === form.tarih &&
      saatlerCakisiyorMu(form.baslangic, form.bitis, n.BaslangicSaati, n.BitisSaati),
  );

  // N-4: Aynı konumda başka gönüllü çakışması önizlemesi
  const otherOverlap = nobetler.some(
    (n) =>
      n.GonulluID !== aktifGonullu.GonulluID &&
      tarihAnahtari(n.NobetTarihi) === form.tarih &&
      n.KonumID === form.konumId &&
      saatlerCakisiyorMu(form.baslangic, form.bitis, n.BaslangicSaati, n.BitisSaati),
  );

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setSunucuHatasi(null);
    setN4UyariBanner(null);
    setLoading(true);
    try {
      const yanit = await nobetApi.ekle({
        konumId: form.konumId,
        nobetTarihi: form.tarih,
        baslangicSaati: form.baslangic,
        bitisSaati: form.bitis,
      });
      await onRefresh();
      if (yanit.uyari) {
        // N-4: Kayıt başarılı + sarı/amber uyarı banner'ı
        setN4UyariBanner(yanit.uyari);
      }
      notify("Yeni nöbetin takvime kaydedildi.");
    } catch (err) {
      // N-3: 409 çakışma hatası veya diğer hatalar kırmızı banner'da
      setSunucuHatasi(err instanceof ApiError ? err.mesaj : "Nöbet kaydedilemedi.");
    } finally {
      setLoading(false);
    }
  };

  const handleIptal = async (nobetId: number) => {
    try {
      await nobetApi.iptal(nobetId);
      await onRefresh();
      notify("Nöbet iptal edildi.");
    } catch (err) {
      notifyError(err instanceof ApiError ? err.mesaj : "Nöbet iptal edilemedi.");
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Gönüllü takvimi"
        title="Nöbetler"
        description="Haftalık bakım planını gör, uygun olduğun konum ve saate nöbet ekle."
      />

      <section className={`${cardClass} overflow-x-auto p-4 sm:p-5`}>
        <div className="min-w-[720px]">
          <div className="grid grid-cols-7 gap-2">
            {days.map((d) => (
              <div
                key={d.tarih}
                className={`rounded-xl p-3 text-center text-sm font-semibold ${
                  d.bugunMu ? "bg-[#2F7D4F] text-white" : "bg-[#F2F4F1] text-[#65736B]"
                }`}
              >
                {d.etiket}
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-7 gap-2">
            {days.map((d) => (
              <div key={d.tarih} className="min-h-36 rounded-xl bg-[#F8F9F7] p-2">
                {nobetler
                  .filter((n) => tarihAnahtari(n.NobetTarihi) === d.tarih)
                  .map((n) => {
                    const benim = n.GonulluID === aktifGonullu.GonulluID;
                    const iptalEdilebilir = nobetIptalEdilebilirMi(n, aktifGonullu.GonulluID);
                    return (
                      <div
                        key={n.NobetID}
                        className={`mb-2 rounded-lg p-2 text-xs ${
                          benim
                            ? "bg-[#DDEDE2] text-[#245E3C]"
                            : "bg-[#FFF0D5] text-[#785318]"
                        }`}
                      >
                        <p className="font-bold">
                          {n.BaslangicSaati}–{n.BitisSaati}
                        </p>
                        <p className="mt-1 leading-snug">{n.BolgeAdi ?? `Konum #${n.KonumID}`}</p>
                        <p className="mt-1 opacity-75">
                          {n.GonulluAdSoyad ?? `Gönüllü #${n.GonulluID}`}
                        </p>
                        {iptalEdilebilir && (
                          <button
                            type="button"
                            onClick={() => void handleIptal(n.NobetID)}
                            className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#B52E2E] hover:underline"
                          >
                            <Icon name="close" className="size-3" />
                            İptal et
                          </button>
                        )}
                      </div>
                    );
                  })}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={`${cardClass} mt-6 p-5 sm:p-6`}>
        <h2 className="text-lg font-semibold">Nöbet ekle</h2>
        <form onSubmit={save} className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">
            Konum
            <select
              value={form.konumId}
              onChange={(e) => {
                setForm({ ...form, konumId: Number(e.target.value) });
                setSunucuHatasi(null);
              }}
              className={`${fieldClass} mt-2`}
            >
              {konumlar.map((k) => (
                <option key={k.KonumID} value={k.KonumID}>
                  {k.BolgeAdi} ({k.Mahalle})
                </option>
              ))}
            </select>
          </label>
          <Field
            label="Tarih"
            name="tarih"
            type="date"
            min={bugun}
            value={form.tarih}
            onChange={(v) => {
              setForm({ ...form, tarih: v });
              setSunucuHatasi(null);
            }}
          />
          <Field
            label="Başlangıç"
            name="baslangic"
            type="time"
            value={form.baslangic}
            onChange={(v) => {
              setForm({ ...form, baslangic: v });
              setSunucuHatasi(null);
            }}
          />
          <Field
            label="Bitiş"
            name="bitis"
            type="time"
            value={form.bitis}
            onChange={(v) => {
              setForm({ ...form, bitis: v });
              setSunucuHatasi(null);
            }}
          />
          <div className="sm:col-span-2">
            {/* N-4: Sarı / amber uyarı banner'ı */}
            {(n4UyariBanner || (otherOverlap && !ownOverlap)) && (
              <div
                role="status"
                className="mb-4 flex items-start gap-2.5 rounded-xl bg-[#FFF1D8] p-3 text-sm font-medium leading-5 text-[#805614]"
              >
                <Icon name="bell" className="size-5 shrink-0" />
                <span className="min-w-0 break-words">
                  {n4UyariBanner || "Bu saatte bu bölgede başka bir gönüllü de var"}
                </span>
              </div>
            )}

            {/* N-3 / N-1 / N-5: Kırmızı hata mesajı */}
            {(sunucuHatasi || ownOverlap || saatHatasi || gecmisTarihHatasi) && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2.5 rounded-xl bg-[#FCEAEA] p-3 text-sm font-medium leading-5 text-[#A52F2F]"
              >
                <Icon name="clock" className="size-5 shrink-0" />
                <span className="min-w-0 break-words">
                  {sunucuHatasi ||
                    gecmisTarihHatasi ||
                    saatHatasi ||
                    "Bu saatlerde çakışan nöbetiniz var"}
                </span>
              </div>
            )}

            <PrimaryActionButton
              type="submit"
              disabled={loading || ownOverlap || Boolean(saatHatasi) || Boolean(gecmisTarihHatasi)}
              icon="calendar"
            >
              {loading ? "Kaydediliyor..." : "Nöbeti kaydet"}
            </PrimaryActionButton>
          </div>
        </form>
      </section>
    </>
  );
}
