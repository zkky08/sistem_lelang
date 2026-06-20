import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

interface ModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function ModalTambahLelang({ onClose, onSuccess }: ModalProps) {
  const [barangList, setBarangList] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    barang_id: '',
    tanggal_mulai: '',
    tanggal_selesai: '',
    status: 'AKTIF'
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchBarang = async () => {
      try {
        const res = await api.get('/barang');
        setBarangList(res.data.filter((b: any) => b.status === 'DIVERIFIKASI'));
      } catch (err) {
        toast.error('Gagal mengambil data barang diverifikasi');
      }
    };
    fetchBarang();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post('/lelang', formData);
      toast.success('Jadwal Lelang berhasil ditambahkan');
      onSuccess();
    } catch (err) {
      toast.error('Gagal menambahkan jadwal lelang');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-lg flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-800">Tambah Jadwal Lelang</h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">
          <form id="form-tambah-lelang" onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Barang (Hanya yang Diverifikasi)</label>
              <select required className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                value={formData.barang_id} onChange={e => setFormData({...formData, barang_id: e.target.value})}>
                <option value="" disabled>Pilih Barang...</option>
                {barangList.map(b => (
                  <option key={b.id} value={b.id}>{b.kode_barang} - {b.nama_barang} (Rp {Number(b.harga_awal).toLocaleString('id-ID')})</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal Mulai</label>
              <input required type="datetime-local" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                 value={formData.tanggal_mulai} onChange={e => setFormData({...formData, tanggal_mulai: e.target.value})} />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal Selesai</label>
              <input required type="datetime-local" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                 value={formData.tanggal_selesai} onChange={e => setFormData({...formData, tanggal_selesai: e.target.value})} />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Status Awal</label>
              <select required className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                <option value="AKTIF">AKTIF</option>
                <option value="DIBATALKAN">DIBATALKAN</option>
                <option value="SELESAI">SELESAI</option>
              </select>
            </div>
          </form>
        </div>
        <div className="p-6 border-t border-slate-200 flex justify-end gap-3 mt-auto">
          <button onClick={onClose} disabled={loading} className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-lg transition">Batal</button>
          <button type="submit" form="form-tambah-lelang" disabled={loading} className="px-4 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition">
            {loading ? 'Menyimpan...' : 'Simpan Jadwal'}
          </button>
        </div>
      </div>
    </div>
  );
}
