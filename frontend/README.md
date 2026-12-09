# frontend/

React + Vite + Tailwind CSS. Tasarım Figma Make ile üretilir (`docs/tasarim/`).

## Kurulum

Figma Make'ten gelen kod varsa onun `package.json` dosyası esas alınır. Sıfırdan başlamak için:

```
cd frontend
npm create vite@latest . -- --template react
npm install axios react-router-dom
```

Tailwind kurulumu için güncel adımlar: https://tailwindcss.com/docs/installation

```
npm install
npm run dev        # http://localhost:5173
```

## Ayarlar

`.env.example` dosyasını `.env` olarak kopyala:

```
VITE_API_URL=http://localhost:5000
```

(Portu API'nin çalıştığı porta göre ayarla.)

## API bağlantısı

```js
// src/api.js
import axios from "axios";
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

// Giriş sonrası token'ı her isteğe ekle
api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem("token");
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});
```

Gönüllü kimliği **istekte gönderilmez**, API token'dan okur. Hata mesajı API'den `e.response?.data?.mesaj` ile gelir. Tekrar uyarısında (B-7) `onayGerekli: true` gelirse onay sorulup istek `onay: true` ile tekrarlanır.

## Klasörler

```
src/
├─ api.js
├─ components/   (StatusBadge, CareCard, PrimaryActionButton, EmptyState, Toast)
└─ pages/        (A: Giris, Kayit, Nobetler, Profil | B: AnaSayfa, Noktalar, NoktaDetay | C: Fidanlar, BakimGecmisi)
```

Ekran dosyaları modül sahibine göre ayrıldığı için PR'larda çakışma çıkmaz.
