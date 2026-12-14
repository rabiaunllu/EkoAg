import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Giris() {
  const [eposta, setEposta] = useState('');
  const [sifre, setSifre] = useState('');
  const [hata, setHata] = useState('');
  const { girisYap } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setHata('');
    try {
      const { data } = await api.post('/api/auth/giris', { eposta, sifre });
      girisYap(data.token, data.gonullu);
      navigate('/nobetler');
    } catch (err) {
      setHata(err.response?.data?.mesaj || 'Giriş yapılamadı.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8F5] flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 w-full max-w-md">
        <h1 className="text-2xl font-bold text-[#2F7D4F] mb-1">EkoAğ Gönüllü Girişi</h1>
        <p className="text-sm text-gray-500 mb-6">Sokak hayvanları ve fidan bakım ağı</p>

        {hata && <div className="mb-4 p-3 rounded-lg bg-red-50 text-[#D64545] text-sm">{hata}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">E-posta</label>
            <input type="email" required value={eposta} onChange={(e) => setEposta(e.target.value)}
              className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2F7D4F]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Şifre</label>
            <input type="password" required value={sifre} onChange={(e) => setSifre(e.target.value)}
              className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2F7D4F]" />
          </div>
          <button type="submit"
            className="w-full py-3 bg-[#2F7D4F] hover:bg-[#256640] text-white font-semibold rounded-lg transition">
            Giriş Yap
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-600">
          Hesabın yok mu? <Link to="/kayit" className="text-[#2F7D4F] font-semibold hover:underline">Kayıt Ol</Link>
        </p>
      </div>
    </div>
  );
}