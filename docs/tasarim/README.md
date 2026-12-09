# Tasarım

Tasarım Figma Make ile üretilip React + Tailwind kodu olarak `frontend/` klasörüne alınacak.

**Figma linki:** (buraya yapıştırın)

## Tasarım ilkeleri

- Mobil öncelikli: gönüllüler sahada telefonla kullanacak.
- Büyük dokunma alanları (en az 48px), tek dokunuşla bakım kaydı.
- Gecikmiş olan şey her zaman en üstte ve en belirgin.

## Renkler ve yazı tipi

| Rol | Renk |
|---|---|
| Ana (orman yeşili) | `#2F7D4F` |
| Uyarı (amber) | `#F2A93B` |
| Gecikmiş (kırmızı, sadece gecikme için) | `#D64545` |
| Arka plan | `#F7F8F5` |
| Yazı tipi | Inter |

Köşeler 16px yuvarlak, kart tabanlı. Mobilde altta sekme çubuğu (Ana Sayfa, Noktalar, Fidanlar, Nöbetler, Profil), masaüstünde yan menü.

## Ortak bileşenler

`StatusBadge` (Güncel / Yaklaşıyor / Gecikmiş / Hiç bakım yok), `CareCard`, `PrimaryActionButton`, `EmptyState`, `Toast`.

## Ekranlar ve sahipleri

| Ekran | Sahip |
|---|---|
| Giriş / Kayıt | A |
| Nöbetler (takvim + ekleme formu) | A |
| Profil | A |
| Ana Sayfa (dashboard) | B |
| Noktalar (liste) | B |
| Nokta detayı | B |
| Fidanlar | C |
| Bakım geçmişi, "Doldurdum/Suladım" akışı | C |

## Veri alan adları

Mock veride bu adlar kullanılır ki API'ye geçiş kolay olsun (veritabanı sütunlarının camelCase hali):
`noktaAdi, kapTuru, bolgeAdi, mahalle, ilce, sonBakimTarihi, fidanKodu, agacTuru, dikimTarihi, nobetTarihi, baslangicSaati, bitisSaati, turAdi, kategori, aciklama`

Figma'dan gelen kod `frontend/` içine alınır. Önce mock veriyle `develop` dalına girer, API bağlantısını modül sahipleri kendi `feature/` dallarında yapar.
