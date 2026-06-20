import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { setCredentials } from '../../redux/slices/authSlice';
import toast from 'react-hot-toast';

// Assets
import logoSilelang from '../../assets/images/logo_lelang.jpg';
import loginIllustration from '../../assets/images/logo_lelang2.png';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Login - SILELANG';
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/login', { email, password });
      dispatch(setCredentials({ user: res.data.user, token: res.data.token }));
      toast.success('Login berhasil');
      
      if (res.data.user.role === 'ADMIN') navigate('/admin');
      else if (res.data.user.role === 'PETUGAS') navigate('/petugas');
      else navigate('/peserta');
    } catch(err) {
      toast.error('Login gagal, periksa email dan password');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white max-w-5xl w-full rounded-2xl shadow-xl flex overflow-hidden border border-slate-100 min-h-[600px]">
        {/* Left Side: Login Form */}
        <div className="flex-1 p-8 sm:p-12 flex flex-col justify-center">
          <div className="flex flex-col items-center mb-8">
            <img src={logoSilelang} alt="Logo SILELANG" className="h-20 mb-4 object-contain" />
            <h2 className="text-3xl font-black text-slate-800 text-center tracking-tight">SILELANG</h2>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1 text-center">Sistem Informasi Lelang Barang Sitaan</p>
            <p className="text-sm text-slate-500 mt-4 text-center leading-relaxed">
              Kelola Barang Sitaan dan Proses Lelang Secara Digital, Aman, dan Terintegrasi.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5 max-w-sm w-full mx-auto">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition shadow-sm" placeholder="Masukkan email" />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition shadow-sm" placeholder="Masukkan password" />
            </div>
            <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg shadow-md hover:bg-indigo-700 hover:shadow-lg transition">
              Login
            </button>
          </form>
          
          <div className="mt-auto pt-8 text-center">
            <p className="text-xs font-medium text-slate-400">© 2026 SILELANG - Sistem Informasi Lelang Barang Sitaan</p>
          </div>
        </div>

        {/* Right Side: Illustration (Desktop Only) */}
        <div className="hidden lg:flex flex-1 bg-indigo-50 items-center justify-center p-12">
          <img src={loginIllustration} alt="Login Illustration" className="max-w-full h-auto object-contain drop-shadow-xl" />
        </div>
      </div>
    </div>
  );
}
