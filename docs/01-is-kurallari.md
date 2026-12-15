# İş Kuralları

Her kuralın bir **kodu**, uygulandığı **yer** ve bir **sahibi** var. Kural değişecekse önce bu dosya değişir (PR ile), sonra kod. Sahipler: A = Kimlik + Nöbet, B = Konum + Mama Noktası, C = Fidan + Bakım.

## Sözlük

- **Konum:** Kampüs veya mahalle içindeki bölge (örn. Yıldız Kampüsü, Orta Bahçe). Nöbetler konum bazlıdır.
- **Mama noktası:** Konuma bağlı mama kabı, su kabı veya ikili istasyon.
- **Fidan:** Konuma bağlı, etiket kodu olan ağaç.
- **Nöbet:** Bir gönüllünün bir konumda, belirli tarih ve saat aralığında saha kontrolü yapma planı. Nöbetçi o konumdaki tüm nokta ve fidanlardan sorumludur.
- **Bakım kaydı:** "Şu gönüllü, şu zaman, şu noktaya/fidana, şu işlemi yaptı" kaydı.
- **Periyot:** Bir nokta veya fidanın en geç ne sıklıkla bakım görmesi gerektiği (nokta: saat, fidan: gün).
- **Gecikmiş:** Periyodunu aşmış nokta veya fidan.

## Roller

Tek rol: **gönüllü**. Yönetici yok. Kurallar veritabanı kısıtları ve trigger'larla, sahiplik kuralları API ile uygulanır.

- Her gönüllü konum, nokta, fidan ekleyebilir, nöbet planlayabilir, bakım girebilir.
- Gönüllü yalnızca kendi nöbetini iptal eder, kendi bakım kaydını (24 saat içinde) düzenler veya siler.
- İşlemi yapan gönüllünün kimliği (GonulluID) **istekten değil giriş token'ından** alınır.

## Gönüllü (sahip: A)

| Kod | Kural | Nerede | Kullanıcıya mesaj |
|---|---|---|---|
| G-1 | Telefon ve e-posta tekil | UNIQUE | Bu telefon veya e-posta zaten kayıtlı |
| G-2 | Şifre hash'lenerek saklanır (BCrypt) | API | - |
| G-3 | Gönüllü silinmez, pasife alınır (AktifMi = 0). Pasif gönüllü giriş yapamaz, yeni nöbet veya bakım giremez. Eski kayıtları kalır | FK + API | Hesabınız pasif |
| G-4 | GonulluID token'dan alınır | API | - |

## Nöbet (sahip: A)

| Kod | Kural | Nerede | Kullanıcıya mesaj |
|---|---|---|---|
| N-1 | Bitiş saati başlangıçtan büyük. Gece yarısını aşan nöbet ikiye bölünür | CHECK | Bitiş saati başlangıçtan sonra olmalı |
| N-2 | Aynı gönüllü, aynı tarih ve başlangıç saatinde ikinci kayıt giremez | UNIQUE (GonulluID, NobetTarihi, BaslangicSaati) | Bu nöbet zaten kayıtlı |
| N-3 | Aynı gönüllünün nöbetleri çakışamaz. 09-10 ile 10-11 çakışmaz, 09-11 ile 10-12 çakışır | Trigger (50001) | Bu saatlerde çakışan nöbetiniz var |
| N-4 | Aynı konumda aynı saatte başka gönüllü de nöbet tutabilir. Engellenmez, uyarılır | API (cevapta `uyari`) | Bu saatte bu bölgede başka bir gönüllü de var |
| N-5 | Geçmiş tarihe nöbet eklenemez. Nöbeti yalnızca sahibi iptal eder, başlamış nöbet iptal edilemez | API | - |
| N-6 | Pasif gönüllüye nöbet yazılamaz | Trigger (50004) | Pasif gönüllü nöbet alamaz |
| N-7 | Nöbetin "yapıldı" bilgisi ayrıca tutulmaz. Gönüllünün o konumda nöbet saatlerinde bakım kaydı varsa yapılmış sayılır (isteğe bağlı view) | View | - |

## Konum, mama noktası, fidan

| Kod | Kural | Nerede | Sahip |
|---|---|---|---|
| K-1 | Her nokta ve fidan tam bir konuma bağlı. İçinde nokta, fidan veya nöbet olan konum silinemez | FK NOT NULL, NO ACTION | B |
| K-2 | Aynı ilçe, mahalle ve bölge adıyla ikinci bir konum açılamaz | UNIQUE (Ilce, Mahalle, BolgeAdi) | B |
| M-1 | KapTuru yalnızca Mama Kabı, Su Kabı, İkili İstasyon | CHECK | B |
| M-2 | BakimPeriyoduSaat > 0, varsayılan 24 | CHECK + DEFAULT | B |
| M-3 | Nokta silinmez, pasife alınır (AktifMi = 0). Pasif noktaya bakım girilemez, gecikmiş listesine girmez | API + Trigger (50003) | B |
| M-4 | Aynı konumda aynı ada sahip ikinci bir mama noktası açılamaz | UNIQUE (KonumID, NoktaAdi) | B |
| F-1 | FidanKodu tekil | UNIQUE | C |
| F-2 | DikimTarihi gelecekte olamaz | CHECK | C |
| F-3 | SulamaPeriyoduGun > 0, varsayılan 3 | CHECK + DEFAULT | C |
| F-4 | Durum: Canlı, Kurudu, Söküldü. Sadece canlı fidan gecikmiş listesine girer. Kurumuş veya sökülmüş fidana bakım girilemez | CHECK + Trigger (50003) | C |

## Bakım kaydı (sahip: C)

| Kod | Kural | Nerede | Kullanıcıya mesaj |
|---|---|---|---|
| B-1 | Hedef tam olarak biri: NoktaID veya FidanID | CHECK | - |
| B-2 | Bakım türünün kategorisi (Mama-Su / Fidan) hedefle uyumlu | Trigger (50002) | Bu bakım türü bu hedefe uygulanamaz |
| B-3 | Bakım türü kap türüyle de uyumlu (Mama Ekleme işlemi Su Kabı'na girilemez). **Karar bekliyor** | Trigger | - |
| B-4 | IslemTarihi varsayılan şimdi, gelecekte olamaz | DEFAULT + CHECK | - |
| B-5 | Nöbet dışında da (acil durumda) bakım girilebilir. NobetID zorunlu değil | Şema kararı | - |
| B-6 | SonBakimTarihi = o hedefin kayıtlarındaki en büyük IslemTarihi. INSERT, UPDATE, DELETE sonrası trigger yeniden hesaplar. Kayıt kalmazsa NULL | Trigger | - |
| B-7 | Tekrar uyarısı: son bakımın üzerinden periyodun yarısı geçmediyse uyarı verilir, "Yine de kaydet" denirse kaydedilir | API | Bu nokta X saat önce doldurulmuş, yine de kaydedeyim mi? |
| B-8 | Bakım kaydını yalnızca giren gönüllü, kayıttan itibaren 24 saat içinde düzenler/siler | API | - |
| B-9 | BakimTurleri sabit referans tablosu, uygulamadan değiştirilmez | Kurulum scripti | - |

**Not (B-6):** SonBakimTarihi bakım kayıtlarından hesaplanabilen türetilmiş bir bilgi. Anahtara bağlı olduğu için 3NF resmen bozulmuyor ama aynı bilgiyi iki yerde tutuyoruz. Sunumda "performans için bilinçli tekrar, trigger ile tutarlı tutuluyor" diye anlatılır.

## Durum hesabı

Geçen süre = şimdi eksi SonBakimTarihi. Oran = geçen süre / periyot (fidan için periyot = SulamaPeriyoduGun x 24 saat).

- **Güncel:** oran < 0.75
- **Yaklaşıyor:** 0.75 ile 1 arası
- **Gecikmiş:** oran > 1
- Nokta için SonBakimTarihi NULL: **"Hiç bakım yok"**, gecikmiş listesine girer.
- Fidan için SonBakimTarihi NULL: referans olarak DikimTarihi kullanılır.
- Pasif nokta ve canlı olmayan fidan hesaba katılmaz.

Eşikler tek yerde (view'lar ve bu dosya) tutulur.

## Hata ve cevap kodları

| Durum | HTTP | Kaynak |
|---|---|---|
| Başarılı ekleme | 201 | API |
| Başarılı ama uyarılı (N-4) | 201 + `uyari` | API |
| Doğrulama hatası | 400 | API |
| Giriş yok / token geçersiz | 401 | API |
| Başkasının kaydına dokunma, süre aşımı | 403 | API |
| UNIQUE ihlali, trigger hatası (50001-50004) | 409 | SQL Server |
| Tekrar uyarısı, onay gerekli (B-7) | 409 + `onayGerekli` | API |

Trigger hata numaraları: **50001** nöbet çakışması, **50002** kategori-hedef uyumsuzluğu, **50003** pasif/kurumuş hedefe bakım, **50004** pasif gönüllü nöbeti.

## Açık kararlar (hepimiz onaylayana kadar taslak)

1. **B-3** bakım türü ve kap türü uyumu eklensin mi? (Öneri: evet)
2. **B-7 ve B-8** yarım periyot ve 24 saat sınırları uygun mu?
3. **Durum eşikleri** 0.75 ve 1 uygun mu?
4. **N-7** "nöbet yapıldı" view'ı kapsama girsin mi?
5. **Giriş/şifre** basit JWT yeterli mi?
