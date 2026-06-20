import React, { useState } from 'react';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

interface ModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function ModalTambahBarang({ onClose, onSuccess }: ModalProps) {
  const [formData, setFormData] = useState({
    kode_barang: '',
    nama_barang: '',
    kategori: 'Otomotif',
    deskripsi: '',
    kondisi: 'Baik',
    harga_awal: '',
  });
  const [foto, setFoto] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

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

      await api.post('/barang', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Barang berhasil ditambahkan');
      onSuccess();
    } catch (err) {
      toast.error('Gagal menambahkan barang');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-800">Tambah Barang Sitaan</h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">
          <form id="form-tambah-barang" onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Kode Barang</label>
                <input required type="text" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                  value={formData.kode_barang} onChange={e => setFormData({...formData, kode_barang: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Barang</label>
                <input required type="text" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                  value={formData.nama_barang} onChange={e => setFormData({...formData, nama_barang: e.target.value})} />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Kategori</label>
                <select required className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                  value={formData.kategori} onChange={e => setFormData({...formData, kategori: e.target.value})}>
                  <option value="Otomotif">Otomotif</option>
                  <option value="Elektronik">Elektronik</option>
                  <option value="Properti">Properti</option>
                  <option value="Aksesoris">Aksesoris</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Kondisi</label>
                <select required className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                   value={formData.kondisi} onChange={e => setFormData({...formData, kondisi: e.target.value})}>
                  <option value="Sangat Baik">Sangat Baik</option>
                  <option value="Baik">Baik</option>
                  <option value="Cukup">Cukup</option>
                  <option value="Rusak Ringan">Rusak Ringan</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Harga Awal (Rp)</label>
              <input required type="number" min="0" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                 value={formData.harga_awal} onChange={e => setFormData({...formData, harga_awal: e.target.value})} />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Deskripsi Utama</label>
              <textarea required rows={4} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                 value={formData.deskripsi} onChange={e => setFormData({...formData, deskripsi: e.target.value})}></textarea>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Upload Foto</label>
              <input type="file" accept="image/jpeg, image/png, image/jpg" className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                 onChange={e => {
                   if (e.target.files && e.target.files.length > 0) {
                     setFoto(e.target.files[0]);
                   }
                 }} />
            </div>
          </form>
        </div>
        <div className="p-6 border-t border-slate-200 flex justify-end gap-3 mt-auto">
          <button onClick={onClose} disabled={loading} className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-lg transition">Batal</button>
          <button type="submit" form="form-tambah-barang" disabled={loading} className="px-4 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition">
            {loading ? 'Menyimpan...' : 'Simpan Barang'}
          </button>
        </div>
      </div>
    </div>
  );
}
