import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';

export default function DetailBarang() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [barang, setBarang] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await api.get(`/petugas/barang/${id}`);
        setBarang(res.data);
      } catch (err) {
        toast.error('Gagal memuat detail barang');
        navigate('/petugas/barang');
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50">
        <p className="text-slate-500 font-medium">Memuat...</p>
      </div>
    );
  }

  if (!barang) return null;

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
      <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center shrink-0 gap-4">
        <button onClick={() => navigate('/petugas/barang')} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Detail Barang: {barang.kode_barang}</h2>
      </header>

      <div className="p-8 flex-1 overflow-y-auto w-full max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 flex flex-col md:flex-row gap-8">
          <div className="w-full md:w-1/3">
            {barang.foto ? (
              <img src={barang.foto} alt={barang.nama_barang} className="w-full h-auto object-cover rounded-xl border border-slate-100 shadow-sm" />
            ) : (
              <div className="w-full aspect-square bg-slate-100 rounded-xl flex items-center justify-center border border-slate-200">
                <span className="text-slate-400 font-medium text-sm">Tidak ada foto</span>
              </div>
            )}
          </div>
          
          <div className="w-full md:w-2/3 space-y-6">
            <div>
              <h3 className="text-2xl font-bold text-slate-800">{barang.nama_barang}</h3>
              <p className="text-sm font-mono text-indigo-600 mt-1">{barang.kode_barang}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Kategori</p>
                <p className="text-sm font-medium text-slate-700">{barang.kategori}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Kondisi</p>
                <p className="text-sm font-medium text-slate-700">{barang.kondisi}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Status</p>
                <div className="mt-1">
                  <span className={`px-2 py-1 rounded text-[10px] font-bold ${
                    barang.status === 'MENUNGGU' ? 'bg-amber-100 text-amber-700' :
                    barang.status === 'DIVERIFIKASI' ? 'bg-emerald-100 text-emerald-700' :
                    barang.status === 'DILELANG' ? 'bg-blue-100 text-blue-700' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {barang.status}
                  </span>
                </div>
              </div>
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Harga Awal</p>
                <p className="text-sm font-bold text-slate-800">Rp {Number(barang.harga_awal).toLocaleString('id-ID')}</p>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
              <p className="text-[10px] uppercase font-bold text-slate-400 mb-2">Deskripsi Detail</p>
              <p className="text-sm text-slate-600 whitespace-pre-wrap leading-relaxed">{barang.deskripsi}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs font-medium text-slate-500">
              <p>Dibuat: {new Date(barang.created_at).toLocaleString('id-ID')}</p>
              <p>Diupdate: {new Date(barang.updated_at).toLocaleString('id-ID')}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
