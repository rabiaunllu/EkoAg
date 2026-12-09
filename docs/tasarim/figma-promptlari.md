# Figma Make Promptları

Önce ana promptu verin, sonra ekran promptlarını tek tek ekleyin. Değişiklik isterken kısa yazın ("Make the overdue badge more prominent").

## Ana prompt

```
Design a mobile-first web app called "EkoAğ" using React and Tailwind CSS.
It is a volunteer coordination tool for feeding stray animals and watering
saplings on campuses and neighborhoods. All UI text must be in Turkish.

Style: clean, friendly, nature-inspired. Primary color forest green (#2F7D4F),
secondary warm amber (#F2A93B) for warnings, soft off-white background (#F7F8F5),
red (#D64545) only for overdue items. Rounded cards (16px), generous spacing,
large tap targets (min 48px) because volunteers use it outdoors on phones.
Font: Inter. Bottom tab navigation on mobile (Ana Sayfa, Noktalar, Fidanlar,
Nöbetler, Profil), sidebar on desktop.

Use mock data only for now. Keep data field names exactly as:
noktaAdi, kapTuru, bolgeAdi, mahalle, ilce, sonBakimTarihi,
fidanKodu, agacTuru, dikimTarihi, nobetTarihi, baslangicSaati, bitisSaati,
turAdi, kategori, aciklama.
Create reusable components: StatusBadge (Güncel / Yaklaşıyor / Gecikmiş / Hiç bakım yok),
CareCard, PrimaryActionButton, EmptyState, Toast.
```

## 1. Giriş / Kayıt
```
Create login and register screens. Register fields: Ad, Soyad, Telefon, E-posta, Şifre. Simple, friendly, with a small leaf logo.
```

## 2. Ana Sayfa
```
Home screen with the heading "Bugün ilgilenilmesi gerekenler". Show a summary row (Gecikmiş nokta sayısı, Gecikmiş fidan sayısı, Bugünkü nöbetim). Below, a list of overdue feeding points and saplings as cards with name, region, and "X gün önce" text, sorted by most overdue, each with a large quick action button ("Doldurdum" / "Suladım").
```

## 3. Noktalar
```
List of feeding points with filters (İlçe, Mahalle, Kap Türü: Mama Kabı / Su Kabı / İkili İstasyon), search box, and a status badge based on last care time. Add a floating "+ Nokta Ekle" button.
```

## 4. Nokta Detayı
```
Detail screen for one feeding point: name, region description (AcikTarif), last care time, big "Doldurdum" and "Su Yeniledim" buttons, optional note field, and a timeline of past care records (volunteer name, type, date, note). If the point was cared for recently, show a confirmation dialog "Bu nokta X saat önce doldurulmuş, yine de kaydedeyim mi?".
```

## 5. Fidanlar
```
Same pattern for saplings: fidanKodu, agacTuru, dikimTarihi, last watering, status badge, "Suladım" button, and a status chip (Canlı / Kurudu / Söküldü).
```

## 6. Nöbetler
```
Weekly calendar of volunteer shifts by location with start and end time. Show a "Nöbet Ekle" form (Konum, Tarih, Başlangıç, Bitiş). If another volunteer already has a shift at the same location and time, show an amber warning banner "Bu saatte bu bölgede başka bir gönüllü de var" but still allow saving. If the user's own shifts overlap, show a red error "Bu saatlerde çakışan nöbetiniz var" and block saving.
```

## 7. Profil
```
Profile screen with volunteer info, their own shifts and recent care records, and logout.
```
