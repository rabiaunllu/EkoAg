# backend/

ASP.NET Core Web API + Dapper + SQL Server.

## İskelet oluşturma (bir kişi yapar, `develop`'a PR açar)

```
cd backend
dotnet new webapi -n EkoAg.Api --use-controllers
cd EkoAg.Api
dotnet add package Dapper
dotnet add package Microsoft.Data.SqlClient
dotnet add package BCrypt.Net-Next
dotnet add package Microsoft.AspNetCore.Authentication.JwtBearer
```

## Ayarlar

1. `appsettings.Example.json` dosyasını `appsettings.Development.json` olarak kopyala ve kendi bilgilerini yaz.
2. `appsettings.Development.json` `.gitignore`'dadır, **GitHub'a gitmez**. Şifre paylaşma.

## Önerilen klasörler

```
EkoAg.Api/
├─ Controllers/     (AuthController, NoktalarController, FidanlarController, BakimController, NobetlerController)
├─ Repositories/    (Dapper + ham SQL, JOIN'ler burada)
├─ Dtos/            (alan adları SQL sütunlarıyla aynı)
└─ Program.cs       (IDbConnection kaydı, CORS, JWT)
```

## Kurallar

- Tüm SQL **parametreli** (`@GonulluID`), string birleştirme yok.
- **GonulluID asla istek gövdesinden alınmaz**, JWT token'dan okunur (G-4).
- `SqlException.Number >= 50000` yakalanır, 409 ve okunur mesaj döner (kodlar `docs/01-is-kurallari.md`).
- Yeni ID için `SCOPE_IDENTITY()` (tabloda trigger var).
- CORS: `http://localhost:5173` (Vite) izinli olmalı.

## Endpoint listesi (taslak)

| Metot | Yol | Sahip |
|---|---|---|
| POST | `/api/auth/kayit`, `/api/auth/giris` | A |
| GET, POST, DELETE | `/api/nobetler` | A |
| GET, POST, PUT | `/api/konumlar`, `/api/noktalar` | B |
| GET | `/api/noktalar/{id}/gecmis`, `/api/gecikmis` | B |
| GET, POST, PUT | `/api/fidanlar` | C |
| POST, PUT, DELETE | `/api/bakim` | C |
| GET | `/api/bakim-turleri` | C |
