import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../redux/store';
import { UserCircle, Save } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { setCredentials } from '../../redux/slices/authSlice';

export default function ProfilPeserta() {
  const { user, token } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    nama: user?.nama || '',
    email: user?.email || '',
    no_hp: user?.no_hp || '',
    alamat: user?.alamat || '',
    password: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.put('/peserta/profile', formData);
      dispatch(setCredentials({ user: res.data, token }));
      toast.success('Profil berhasil diupdate');
      // clear password field
      setFormData(prev => ({ ...prev, password: '' }));
    } catch (err) {
      toast.error('Gagal mengupdate profil');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
      <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center shrink-0">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Profil Saya</h2>
      </header>
      
      <div className="p-8 flex-1 overflow-y-auto w-full max-w-3xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 flex flex-col items-center">
          <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 mb-6">
            <UserCircle className="w-16 h-16" />
          </div>
          <h3 className="text-2xl font-bold text-slate-800 mb-1">{user?.nama}</h3>
          <p className="text-sm text-slate-500 font-bold uppercase tracking-widest mb-8">{user?.role}</p>

          <form id="form-edit-profil-peserta" onSubmit={handleSubmit} className="w-full text-left space-y-6 border-t border-slate-100 pt-8">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">Nama Lengkap</label>
                <input required type="text" className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm bg-slate-50 focus:outline-none focus:border-indigo-500"
                  value={formData.nama} onChange={e => setFormData({...formData, nama: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">Email</label>
                <input required type="email" className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm bg-slate-50 focus:outline-none focus:border-indigo-500"
                  value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">Nomor Handphone</label>
                <input type="text" className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm bg-slate-50 focus:outline-none focus:border-indigo-500"
                  value={formData.no_hp} onChange={e => setFormData({...formData, no_hp: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">Password Baru (Opsional)</label>
                <input type="password" placeholder="Kosongkan jika tidak ingin diubah" className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm bg-slate-50 focus:outline-none focus:border-indigo-500"
                  value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Alamat Detail</label>
              <textarea rows={3} className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm bg-slate-50 focus:outline-none focus:border-indigo-500"
                 value={formData.alamat} onChange={e => setFormData({...formData, alamat: e.target.value})}></textarea>
            </div>

            <div className="flex justify-end pt-4">
               <button type="submit" disabled={loading} className="px-6 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition flex items-center gap-2 cursor-pointer">
                 <Save className="w-4 h-4" /> {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
               </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
