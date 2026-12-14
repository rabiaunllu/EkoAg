import { useState, type FormEvent } from "react";
import { Field } from "../components/Field";
import { Icon } from "../components/Icon";
import { Logo } from "../components/Logo";
import { PrimaryActionButton } from "../components/PrimaryActionButton";
import { cardClass } from "../components/styles";
import { ApiError, authApi } from "../services/api";
import type { Gonullu } from "../types/ekoag";

export function AuthPage({ onLogin }: { onLogin: (gonullu: Gonullu) => void }) {
  const [mode, setMode] = useState<"Giriş" | "Kayıt">("Giriş");
  const [ad, setAd] = useState("");
  const [soyad, setSoyad] = useState("");
  const [telefon, setTelefon] = useState("");
  const [eposta, setEposta] = useState("");
  const [sifre, setSifre] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const yanit =
        mode === "Giriş"
          ? await authApi.giris({ eposta, sifre })
          : await authApi.kayit({ ad, soyad, telefon, eposta, sifre });
      onLogin(yanit.gonullu);
    } catch (err) {
      setError(err instanceof ApiError ? err.mesaj : "İşlem sırasında bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F7F8F5] px-4 py-8 sm:flex sm:items-center sm:justify-center">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-7 flex justify-center">
          <Logo />
        </div>
        <section className={`${cardClass} p-5 sm:p-7`}>
          <div className="grid grid-cols-2 rounded-xl bg-[#F0F3EF] p-1">
            {(["Giriş", "Kayıt"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setMode(item);
                  setError("");
                }}
                className={`min-h-12 rounded-lg text-sm font-semibold transition-[background-color,color,box-shadow] ${
                  mode === item ? "bg-white text-[#2F7D4F] shadow-sm" : "text-[#6C7971]"
                }`}
              >
                {item} yap
              </button>
            ))}
          </div>
          <div className="mt-6">
            <h1 className="text-2xl font-bold tracking-[-0.025em]">
              {mode === "Giriş" ? "Tekrar hoş geldin" : "EkoAğ’a katıl"}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#65736B]">
              {mode === "Giriş"
                ? "Bakım rotana kaldığın yerden devam et."
                : "Mahallendeki canlılar için gönüllü ol."}
            </p>
          </div>
          <form onSubmit={submit} className="mt-6 space-y-4">
            {mode === "Kayıt" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Ad"
                  name="ad"
                  autoComplete="given-name"
                  value={ad}
                  onChange={setAd}
                />
                <Field
                  label="Soyad"
                  name="soyad"
                  autoComplete="family-name"
                  value={soyad}
                  onChange={setSoyad}
                />
              </div>
            )}
            {mode === "Kayıt" && (
              <Field
                label="Telefon"
                name="telefon"
                type="tel"
                autoComplete="tel"
                placeholder="05XX XXX XX XX"
                value={telefon}
                onChange={setTelefon}
              />
            )}
            <Field
              label="E-posta"
              name="eposta"
              type="email"
              autoComplete="email"
              placeholder="ornek@eposta.com"
              value={eposta}
              onChange={setEposta}
            />
            <Field
              label="Şifre"
              name="sifre"
              type="password"
              autoComplete={mode === "Giriş" ? "current-password" : "new-password"}
              placeholder="En az 8 karakter"
              value={sifre}
              onChange={setSifre}
            />
            {error && (
              <div
                role="alert"
                className="flex items-center gap-2.5 rounded-xl bg-[#FCEAEA] p-3.5 text-sm font-medium text-[#A52F2F]"
              >
                <Icon name="warning" className="size-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            <PrimaryActionButton
              type="submit"
              icon={mode === "Giriş" ? "user" : "leaf"}
              disabled={loading}
              className="w-full"
            >
              {loading
                ? "Lütfen bekleyin..."
                : mode === "Giriş"
                  ? "Giriş yap"
                  : "Kayıt ol"}
            </PrimaryActionButton>
          </form>
          <p className="mt-5 text-center text-sm text-[#65736B]">
            {mode === "Giriş" ? "Henüz hesabın yok mu?" : "Zaten hesabın var mı?"}{" "}
            <button
              type="button"
              onClick={() => {
                setMode(mode === "Giriş" ? "Kayıt" : "Giriş");
                setError("");
              }}
              className="min-h-12 font-semibold text-[#2F7D4F] underline-offset-4 hover:underline"
            >
              {mode === "Giriş" ? "Kayıt ol" : "Giriş yap"}
            </button>
          </p>
        </section>
      </div>
    </main>
  );
}
