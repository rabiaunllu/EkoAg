import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';

export default function Kayit() {
  const [form, setForm] = useState({ ad: '', soyad: '', telefon: '', eposta: '', sifre: '' });
  const [hata, setHata] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setHata('');
    try {
      await api.post('/api/auth/kayit', form);
      navigate('/giris');
    } catch (err) {
      setHata(err.response?.data?.mesaj || 'Kayıt başarısız.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8F5] flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 w-full max-w-md">
        <h1 className="text-2xl font-bold text-[#2F7D4F] mb-6">Gönüllü Kaydı</h1>

        {hata && <div className="mb-4 p-3 rounded-lg bg-red-50 text-[#D64545] text-sm">{hata}</div>}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Ad" required value={form.ad}
              onChange={(e) => setForm({ ...form, ad: e.target.value })}
              className="px-3 py-2.5 border rounded-lg" />
            <input placeholder="Soyad" required value={form.soyad}
              onChange={(e) => setForm({ ...form, soyad: e.target.value })}
              className="px-3 py-2.5 border rounded-lg" />
          </div>
          <input placeholder="Telefon (05xx...)" required value={form.telefon}
            onChange={(e) => setForm({ ...form, telefon: e.target.value })}
            className="w-full px-3 py-2.5 border rounded-lg" />
          <input type="email" placeholder="E-posta" required value={form.eposta}
            onChange={(e) => setForm({ ...form, eposta: e.target.value })}
            className="w-full px-3 py-2.5 border rounded-lg" />
          <input type="password" placeholder="Şifre" required value={form.sifre}
            onChange={(e) => setForm({ ...form, sifre: e.target.value })}
            className="w-full px-3 py-2.5 border rounded-lg" />
          <button type="submit"
            className="w-full py-3 bg-[#2F7D4F] hover:bg-[#256640] text-white font-semibold rounded-lg">
            Kayıt Ol
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-600">
          Zaten üye misin? <Link to="/giris" className="text-[#2F7D4F] font-semibold hover:underline">Giriş Yap</Link>
        </p>
      </div>
    </div>
  );
}