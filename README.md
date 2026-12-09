# EkoAğ

Kampüslerde ve mahallelerde gönüllülerin yürüttüğü **sokak hayvanı besleme** ve **fidan sulama** işlerini tek bir veritabanında takip eden sistem.

> Marmara Üniversitesi, Teknoloji Fakültesi, Bilgisayar Mühendisliği, Veritabanı dersi projesi.
> Ekip: Salih Eymen Dönmez (170424006), Rabiya Ünlü (170424038), Elif Naz Kıdıl (170424052)

## Problem

Bu işler genelde WhatsApp gruplarından yürütülüyor. Mesajlar karıştığı için aynı mama noktasına art arda gidiliyor, bazı bölgeler günlerce ihmal ediliyor, fidanların sulama zamanı unutuluyor, nöbetler çakışıyor.

## Amaç

Hangi mama kabının ne zaman doldurulduğunu ve fidanların ne zaman sulandığını şeffaf biçimde kayıt altına almak, nöbet çakışmalarını engellemek.

**Tasarım kararı:** Yönetici rolü yok. Birbirini tanımayan gönüllülerden oluşan bir topluluk için tek kişiye yöneticilik vermek işleyişi yavaşlatır. Kurallar veritabanı kısıtları ve trigger'larla uygulanır.

## Teknoloji

| Katman | Seçim |
|---|---|
| Veritabanı | SQL Server (T-SQL), SSMS |
| Backend | ASP.NET Core Web API + Dapper |
| Frontend | React + Vite + Tailwind CSS (Figma tasarımından) |

## Klasör yapısı

```
ekoag/
├─ README.md
├─ CONTRIBUTING.md        Git akışı, branch, commit, PR kuralları
├─ .github/               PR şablonu, issue şablonu
├─ docs/
│  ├─ 01-is-kurallari.md       Tüm iş kuralları (G-1, N-3, B-6 ...)
│  ├─ 02-is-akislari.md        Adım adım akışlar + sunum demosu
│  ├─ 03-is-paylasimi.md       Kim neyi yapıyor, haftalık plan
│  ├─ 04-iliski-haritasi.md    Ekran → API → SQL ilişkisi
│  ├─ 05-final-eslestirme.md   Ders gereksinimi → bizim karşılığımız
│  ├─ 06-sunum-plani.md        Sunum sırası, demo kontrol listesi, beklenen sorular
│  ├─ tasarim/                 Figma promptları, renk ve ekran listesi
│  └─ rapor/                   Ara rapor 1, 2 ve final raporu
├─ database/              SQL dosyaları (ortak paydamız)
│  └─ sorgular/                Final için GROUP BY, LEFT JOIN, alt sorgu, transaction
├─ backend/               ASP.NET Core API
└─ frontend/              React uygulaması
```

## Hızlı başlangıç

1. Repoyu klonla: `git clone <repo-url>` ve `develop` dalına geç.
2. SQL Server ve SSMS kur (Mac için Docker + Azure Data Studio, bkz. `database/README.md`).
3. `database/calistir.bat` dosyasını çalıştır (Mac/Linux: `calistir.sh`). `EkoAgDB` sıfırdan kurulur.
4. Backend ve frontend kurulumu için `backend/README.md` ve `frontend/README.md`.

## Çalışma şekli

Her kişi kendi modülünü uçtan uca yapar (SQL + API + ekran). Ayrıntı: `docs/03-is-paylasimi.md`. Git kuralları: `CONTRIBUTING.md`.
