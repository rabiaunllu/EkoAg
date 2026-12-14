import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Nobetler() {
  const { user } = useAuth();
  const [nobetler, setNobetler] = useState([]);
  const [form, setForm] = useState({ konumId: 1, nobetTarihi: '', baslangicSaati: '09:00', bitisSaati: '11:00' });
  const [hata, setHata] = useState('');
  const [uyari, setUyari] = useState('');

  const yukle = async () => {
    const { data } = await api.get('/api/nobetler');
    setNobetler(data);
  };

  useEffect(() => { yukle(); }, []);

  const handleEkle = async (e) => {
    e.preventDefault();
    setHata('');
    setUyari('');
    try {
      const { data } = await api.post('/api/nobetler', {
        konumId: Number(form.konumId),
        nobetTarihi: form.nobetTarihi,
        baslangicSaati: `${form.baslangicSaati}:00`,
        bitisSaati: `${form.bitisSaati}:00`,
      });
      if (data.uyari) setUyari(data.uyari);
      yukle();
    } catch (err) {
      setHata(err.response?.data?.mesaj || 'Nöbet eklenemedi.');
    }
  };

  const handleSil = async (id) => {
    setHata('');
    try {
      await api.delete(`/api/nobetler/${id}`);
      yukle();
    } catch (err) {
      setHata(err.response?.data?.mesaj || 'Nöbet iptal edilemedi.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <h2 className="text-lg font-bold text-gray-800 mb-4">Yeni Nöbet Planla</h2>

        {hata && <div className="mb-3 p-3 rounded-lg bg-red-50 text-[#D64545] text-sm font-medium">{hata}</div>}
        {uyari && <div className="mb-3 p-3 rounded-lg bg-amber-50 text-amber-800 border border-[#F2A93B] text-sm">{uyari}</div>}

        <form onSubmit={handleEkle} className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <select value={form.konumId} onChange={(e) => setForm({ ...form, konumId: e.target.value })}
            className="px-3 py-2.5 border rounded-lg">
            <option value={1}>Beşiktaş - Orta Bahçe</option>
            <option value={2}>Beşiktaş - Müh. Fak. Önü</option>
            <option value={3}>Esenler - Davutpaşa Giriş</option>
          </select>
          <input type="date" required value={form.nobetTarihi}
            onChange={(e) => setForm({ ...form, nobetTarihi: e.target.value })}
            className="px-3 py-2.5 border rounded-lg" />
          <input type="time" required value={form.baslangicSaati}
            onChange={(e) => setForm({ ...form, baslangicSaati: e.target.value })}
            className="px-3 py-2.5 border rounded-lg" />
          <input type="time" required value={form.bitisSaati}
            onChange={(e) => setForm({ ...form, bitisSaati: e.target.value })}
            className="px-3 py-2.5 border rounded-lg" />
          <button type="submit"
            className="py-2.5 px-4 bg-[#2F7D4F] hover:bg-[#256640] text-white font-semibold rounded-lg">
            Nöbet Al
          </button>
        </form>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <h2 className="text-lg font-bold text-gray-800 mb-4">Planlı Nöbetler</h2>
        <div className="space-y-3">
          {nobetler.map((n) => (
            <div key={n.nobetID} className="flex items-center justify-between p-4 rounded-xl bg-[#F7F8F5] border">
              <div>
                <p className="font-semibold text-gray-800">{n.bolgeAdi} ({n.ilce})</p>
                <p className="text-sm text-gray-600">
                  {n.ad} {n.soyad} • {new Date(n.nobetTarihi).toLocaleDateString('tr-TR')} ({n.baslangicSaati.slice(0, 5)} - {n.bitisSaati.slice(0, 5)})
                </p>
              </div>
              {user?.gonulluID === n.gonulluID && (
                <button onClick={() => handleSil(n.nobetID)}
                  className="px-3 py-2 text-sm bg-red-50 text-[#D64545] hover:bg-red-100 rounded-lg font-medium">
                  İptal Et
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}