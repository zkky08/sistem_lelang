import React, { useEffect, useState } from 'react';
import { ArrowLeft, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';

export default function DetailBarangPeserta() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [barang, setBarang] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [nominal, setNominal] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchDetail = async () => {
    try {
      const res = await api.get(`/peserta/barang/${id}`);
      setBarang(res.data);
    } catch (err) {
      toast.error('Gagal memuat barang');
      navigate('/peserta/barang');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!barang || !barang.lelang || barang.lelang.length === 0) return;
    
    setSubmitting(true);
    try {
      await api.post('/peserta/penawaran', {
        lelang_id: barang.lelang[0].id,
        nominal: parseInt(nominal)
      });
      toast.success('Penawaran berhasil diajukan!');
      setNominal('');
      fetchDetail(); // Refresh data to get new highest bid
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal mengajukan penawaran');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50">
        <p className="text-slate-500 font-medium">Memuat Detail...</p>
      </div>
    );
  }

  if (!barang) return null;

  const lelang = barang.lelang[0];
  const highestBid = barang.highestBid || 0;

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
      <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center shrink-0 gap-4">
        <button onClick={() => navigate('/peserta/barang')} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Detail: {barang.nama_barang}</h2>
      </header>

      <div className="p-8 flex-1 overflow-y-auto w-full max-w-5xl mx-auto flex flex-col lg:flex-row gap-8">
        
        {/* Info Box */}
        <div className="w-full lg:w-2/3 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col gap-6">
            {barang.foto && (
               <img src={barang.foto} alt={barang.nama_barang} className="w-full max-h-96 object-cover rounded-xl border border-slate-100 shadow-sm" />
            )}
            <div>
              <h3 className="text-2xl font-bold text-slate-800">{barang.nama_barang}</h3>
              <p className="text-sm font-mono text-indigo-600 mt-1">{barang.kode_barang}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Kategori</p>
                <p className="text-sm font-medium text-slate-800">{barang.kategori}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Kondisi</p>
                <p className="text-sm font-medium text-slate-800">{barang.kondisi}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                 <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Mulai Lelang</p>
                 <p className="text-sm font-medium text-slate-800">{new Date(lelang.tanggal_mulai).toLocaleString('id-ID')}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 border-l-4 border-l-red-400">
                 <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Selesai Lelang</p>
                 <p className="text-sm font-medium text-red-600">{new Date(lelang.tanggal_selesai).toLocaleString('id-ID')}</p>
              </div>
            </div>

            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 mb-2">Deskripsi</p>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">{barang.deskripsi}</p>
            </div>
          </div>
        </div>

        {/* Bidding Sidebar */}
        <div className="w-full lg:w-1/3 space-y-6">
           <div className="bg-indigo-600 rounded-xl shadow-lg p-6 text-white text-center">
             <p className="text-indigo-200 text-xs font-bold uppercase tracking-wider mb-2">Penawaran Tertinggi</p>
             <h3 className="text-3xl font-black mb-1">Rp {highestBid > 0 ? highestBid.toLocaleString('id-ID') : Number(barang.harga_awal).toLocaleString('id-ID')}</h3>
             {highestBid === 0 && <p className="text-xs text-indigo-200">Belum ada penawaran</p>}
           </div>

           <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
             <h4 className="font-bold text-sm text-slate-800 mb-4 border-b border-slate-100 pb-2">Ajukan Penawaran Baru</h4>
             <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Nominal (Rp)</label>
                  <input required min={(highestBid > 0 ? highestBid : Number(barang.harga_awal)) + 1} type="number" 
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm font-bold text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    placeholder="Contoh: 1500000"
                    value={nominal}
                    onChange={e => setNominal(e.target.value)}
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Harus lebih besar dari Rp {(highestBid > 0 ? highestBid : Number(barang.harga_awal)).toLocaleString('id-ID')}</p>
                </div>
                <button type="submit" disabled={submitting} className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-sm shadow-sm transition cursor-pointer">
                  {submitting ? 'Mengirim...' : <><Send className="w-4 h-4" /> Kirim Penawaran</>}
                </button>
             </form>
           </div>
        </div>

      </div>
    </div>
  );
}
