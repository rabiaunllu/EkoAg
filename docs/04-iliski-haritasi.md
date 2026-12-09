# İlişki Haritası

## Tablolar arası ilişkiler (FK)

| Alt tablo | Yabancı anahtar | Ana tablo | İlişki |
|---|---|---|---|
| MamaNoktalari | KonumID | Konumlar | N:1 |
| Fidanlar | KonumID | Konumlar | N:1 |
| GonulluNobetleri | GonulluID | Gonulluler | N:1 |
| GonulluNobetleri | KonumID | Konumlar | N:1 |
| BakimKayitlari | GonulluID | Gonulluler | N:1 |
| BakimKayitlari | BakimTurID | BakimTurleri | N:1 |
| BakimKayitlari | NoktaID | MamaNoktalari | N:1 (NULL olabilir) |
| BakimKayitlari | FidanID | Fidanlar | N:1 (NULL olabilir) |

Gonulluler ile Konumlar arasındaki **N:M** ilişki GonulluNobetleri ara tablosuyla kurulur (nöbet tarihi ve saatleri ilişkinin kendi nitelikleri).

## Ekran → API → SQL

| Ekran | API | SQL'de kullanılan ilişki |
|---|---|---|
| Nokta listesi | `GET /api/noktalar` | MamaNoktalari **JOIN** Konumlar |
| Nokta detayı / geçmiş | `GET /api/noktalar/{id}/gecmis` | BakimKayitlari **JOIN** Gonulluler **JOIN** BakimTurleri |
| "Doldurdum" butonu | `POST /api/bakim` | BakimKayitlari INSERT, trigger SonBakimTarihi'ni günceller |
| Gecikmiş liste (dashboard) | `GET /api/gecikmis` | `vw_GecikmisNoktalar`, `vw_GecikmisFidanlar` |
| Nöbet takvimi | `GET /api/nobetler` | GonulluNobetleri **JOIN** Gonulluler **JOIN** Konumlar |
| Nöbet ekleme | `POST /api/nobetler` | INSERT, çakışma trigger'ı |
| Fidan listesi | `GET /api/fidanlar` | Fidanlar **JOIN** Konumlar |

## Silme davranışı (FK)

Hiçbir ana tabloda CASCADE yok (NO ACTION). Silme yerine pasife alma kullanılır (G-3, M-3, F-4). Yalnızca nöbet iptali ve 24 saat içindeki bakım kaydı silme gerçek DELETE'tir.
