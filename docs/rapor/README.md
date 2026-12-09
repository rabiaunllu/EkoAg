# Rapor klasörü

Buraya konur:

- `AraRapor_1.pdf` (proje tanıtımı ve normalizasyon)
- `AraRapor_2.pdf` (DDL ve DML)
- `FinalRapor` (yönerge gelince)

Final raporunda **"Ara rapordan değişiklikler ve gerekçeleri"** başlıklı kısa bir tablo olsun. Örnek satırlar:

| Değişiklik | Gerekçe |
|---|---|
| Kategori değeri her yerde `Mama-Su` yapıldı | Rapor 2'de bir yerde `MamaSu` yazılmıştı |
| Nöbet çakışma trigger'ı eklendi | Sadece aynı başlangıç saati engelleniyordu |
| Nokta ve fidana periyot alanı eklendi | "Gecikmiş" tanımı veriye bağlansın |
| `SonBakimTarihi` trigger'ı INSERT, UPDATE, DELETE'i kapsıyor | Kayıt silinince tarih bayat kalıyordu |
