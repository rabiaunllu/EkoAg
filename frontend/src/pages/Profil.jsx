import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Profil() {
  const [profil, setProfil] = useState(null);
  const { cikisYap } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/api/auth/profil').then((res) => setProfil(res.data));
  }, []);

  const handlePasifeAl = async () => {
    if (!confirm('Hesabınızı pasife almak istediğinize emin misiniz?')) return;
    await api.put('/api/auth/pasife-al');
    cikisYap();
    navigate('/giris');
  };

  if (!profil) return <div className="p-6">Yükleniyor...</div>;

  return (
    <div className="max-w-xl mx-auto p-4">
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
        <h2 className="text-xl font-bold text-gray-800">{profil.ad} {profil.soyad}</h2>
        <div className="text-sm text-gray-600 space-y-1">
          <p><strong>E-posta:</strong> {profil.eposta}</p>
          <p><strong>Telefon:</strong> {profil.telefon}</p>
          <p><strong>Durum:</strong> {profil.aktifMi ? 'Aktif Gönüllü' : 'Pasif'}</p>
        </div>
        <div className="pt-4 flex gap-3">
          <button onClick={() => { cikisYap(); navigate('/giris'); }}
            className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium text-gray-700">
            Çıkış Yap
          </button>
          <button onClick={handlePasifeAl}
            className="px-4 py-2.5 bg-red-50 text-[#D64545] hover:bg-red-100 rounded-lg font-medium">
            Hesabı Pasife Al
          </button>
        </div>
      </div>
    </div>
  );
}