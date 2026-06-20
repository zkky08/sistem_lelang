import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';

export default function EditBarang() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    kode_barang: '',
    nama_barang: '',
    kategori: '',
    deskripsi: '',
    kondisi: '',
    harga_awal: '',
  });
  const [foto, setFoto] = useState<File | null>(null);
  const [currentFoto, setCurrentFoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await api.get(`/petugas/barang/${id}`);
        const b = res.data;
        setFormData({
          kode_barang: b.kode_barang,
          nama_barang: b.nama_barang,
          kategori: b.kategori,
          deskripsi: b.deskripsi,
          kondisi: b.kondisi,
          harga_awal: b.harga_awal,
        });
        setCurrentFoto(b.foto);
      } catch (err) {
        toast.error('Gagal memuat barang');
        navigate('/petugas/barang');
      } finally {
        setInitialLoading(false);
      }
    };
    fetchDetail();
  }, [id, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });
      if (foto) {
        data.append('foto', foto);
      }

      await api.put(`/petugas/barang/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Data barang berhasil diupdate');
      navigate('/petugas/barang');
    } catch (err) {
      toast.error('Gagal mengupdate barang');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50">
        <p className="text-slate-500 font-medium">Memuat form edit...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
      <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center shrink-0 gap-4">
        <button onClick={() => navigate('/petugas/barang')} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Edit Barang: {formData.kode_barang}</h2>
      </header>

      <div className="p-8 flex-1 overflow-y-auto w-full max-w-3xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
          <form id="form-edit-barang" onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">Kode Barang</label>
                <input required type="text" className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500 bg-slate-50"
                  value={formData.kode_barang} onChange={e => setFormData({...formData, kode_barang: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">Nama Barang</label>
                <input required type="text" className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500 bg-slate-50"
                  value={formData.nama_barang} onChange={e => setFormData({...formData, nama_barang: e.target.value})} />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">Kategori</label>
                <select required className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500 bg-slate-50"
                  value={formData.kategori} onChange={e => setFormData({...formData, kategori: e.target.value})}>
                  <option value="Otomotif">Otomotif</option>
                  <option value="Elektronik">Elektronik</option>
                  <option value="Properti">Properti</option>
                  <option value="Aksesoris">Aksesoris</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">Kondisi</label>
                <select required className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500 bg-slate-50"
                   value={formData.kondisi} onChange={e => setFormData({...formData, kondisi: e.target.value})}>
                  <option value="Sangat Baik">Sangat Baik</option>
                  <option value="Baik">Baik</option>
                  <option value="Cukup">Cukup</option>
                  <option value="Rusak Ringan">Rusak Ringan</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Harga Awal (Rp)</label>
              <input required type="number" min="0" className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500 bg-slate-50"
                 value={formData.harga_awal} onChange={e => setFormData({...formData, harga_awal: e.target.value})} />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Deskripsi Detail</label>
              <textarea required rows={5} className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500 bg-slate-50"
                 value={formData.deskripsi} onChange={e => setFormData({...formData, deskripsi: e.target.value})}></textarea>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Upload Foto Barang Baru (Opsional)</label>
              
              {currentFoto && !foto && (
                <div className="mb-4">
                  <p className="text-xs text-slate-500 mb-2">Foto Saat Ini:</p>
                  <img src={currentFoto} alt="Current" className="w-32 h-32 object-cover rounded-lg border border-slate-200" />
                </div>
              )}

              <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 bg-slate-50 flex flex-col items-center justify-center text-center">
                <input type="file" accept="image/jpeg, image/png, image/jpg" className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-100 file:text-indigo-700 hover:file:bg-indigo-200 cursor-pointer"
                   onChange={e => {
                     if (e.target.files && e.target.files.length > 0) {
                       setFoto(e.target.files[0]);
                     }
                   }} />
                 <p className="text-[10px] text-slate-400 mt-2">Maksimal ukuran file: 5MB. Format: JPG, PNG, JPEG.</p>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-200 flex justify-end gap-4">
              <button type="button" onClick={() => navigate('/petugas/barang')} disabled={loading} className="px-6 py-2 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition cursor-pointer">
                Batalkan
              </button>
              <button type="submit" disabled={loading} className="px-6 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition cursor-pointer">
                {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
