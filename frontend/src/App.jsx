import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Giris from './pages/Giris';
import Kayit from './pages/Kayit';
import Nobetler from './pages/Nobetler';
import Profil from './pages/Profil';

function Koruma({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/giris" />;
}

function Navbar() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
      <span className="font-bold text-lg text-[#2F7D4F]">EkoAğ</span>
      <div className="flex gap-5 text-sm font-medium text-gray-700">
        <Link to="/nobetler" className="hover:text-[#2F7D4F]">Nöbet Takvimi</Link>
        <Link to="/profil" className="hover:text-[#2F7D4F]">Profilim ({user.ad})</Link>
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-[#F7F8F5]">
          <Navbar />
          <Routes>
            <Route path="/giris" element={<Giris />} />
            <Route path="/kayit" element={<Kayit />} />
            <Route path="/nobetler" element={<Koruma><Nobetler /></Koruma>} />
            <Route path="/profil" element={<Koruma><Profil /></Koruma>} />
            <Route path="*" element={<Navigate to="/nobetler" />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}