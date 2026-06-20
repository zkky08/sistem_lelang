import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Edit2, Trash2, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import ConfirmModal from '../../components/ConfirmModal';

export default function PetugasDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalBarang: 0,
    menungguVerifikasi: 0,
    diverifikasi: 0,
    terjual: 0,
  });
  const [recentBarang, setRecentBarang] = useState<any[]>([]);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const fetchDashboardData = async () => {
    try {
      const res = await api.get('/petugas/dashboard');
      setStats({
        totalBarang: res.data.totalBarang,
        menungguVerifikasi: res.data.menungguVerifikasi,
        diverifikasi: res.data.diverifikasi,
        terjual: res.data.terjual,
      });
      setRecentBarang(res.data.barangTerbaru);
    } catch (error) {
      console.error(error);
      toast.error('Gagal mengambil data dashboard');
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const openDeleteConfirm = (id: number) => {
    setSelectedId(id);
    setIsConfirmOpen(true);
  };

  const handleDelete = async () => {
    if (!selectedId) return;
    try {
      await api.delete(`/petugas/barang/${selectedId}`);
      toast.success('Barang dihapus');
      fetchDashboardData();
    } catch (err) {
      toast.error('Gagal menghapus barang');
    } finally {
      setIsConfirmOpen(false);
      setSelectedId(null);
    }
  };

  return (
    <>
      <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Dashboard Petugas</h2>
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/petugas/barang/tambah')} className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg shadow-sm cursor-pointer hover:bg-indigo-700 transition">
            TAMBAH BARANG
          </button>
        </div>
      </header>
      
      <div className="p-8 flex-1 flex flex-col gap-6 overflow-y-auto">
        {/* Stat Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Barang Saya</p>
            <p className="text-2xl font-bold text-slate-800">{stats.totalBarang}</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Menunggu Verifikasi</p>
            <p className="text-2xl font-bold text-amber-600">{stats.menungguVerifikasi}</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Sudah Diverifikasi</p>
            <p className="text-2xl font-bold text-emerald-600">{stats.diverifikasi}</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Barang Terjual</p>
            <p className="text-2xl font-bold text-indigo-600">{stats.terjual}</p>
          </div>
        </div>

        {/* Main Visual Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Items Table */}
          <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-800">Barang Terbaru Saya</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-[10px] uppercase text-slate-500 font-bold border-b border-slate-100">
                  <tr>
                    <th className="px-4 py-3">Kode</th>
                    <th className="px-4 py-3">Nama Barang</th>
                    <th className="px-4 py-3">Kategori</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Tanggal Input</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="text-xs text-slate-600">
                  {recentBarang.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-4 text-center text-slate-400">Belum ada barang</td>
                    </tr>
                  )}
                  {recentBarang.map(item => (
                    <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-indigo-600">{item.kode_barang}</td>
                      <td className="px-4 py-3 font-medium">
                        {item.foto && <img src={item.foto} alt={item.nama_barang} className="w-6 h-6 object-cover inline-block mr-2 rounded" />}
                        {item.nama_barang}
                      </td>
                      <td className="px-4 py-3">{item.kategori}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold ${
                          item.status === 'MENUNGGU' ? 'bg-amber-100 text-amber-700' :
                          item.status === 'DIVERIFIKASI' ? 'bg-emerald-100 text-emerald-700' :
                          item.status === 'DILELANG' ? 'bg-blue-100 text-blue-700' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">{new Date(item.created_at).toLocaleDateString('id-ID')}</td>
                      <td className="px-4 py-3 text-right flex items-center justify-end gap-2">
                        <button onClick={() => navigate(`/petugas/barang/${item.id}`)} title="Detail" className="p-1.5 text-slate-400 hover:text-indigo-600 bg-white rounded border border-slate-200 cursor-pointer">
                          <Eye className="w-4 h-4" />
                        </button>
                        {item.status === 'MENUNGGU' && (
                          <>
                            <button onClick={() => navigate(`/petugas/barang/edit/${item.id}`)} title="Edit" className="p-1.5 text-slate-400 hover:text-indigo-600 bg-white rounded border border-slate-200 cursor-pointer">
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button onClick={() => openDeleteConfirm(item.id)} title="Hapus" className="p-1.5 text-slate-400 hover:text-red-600 bg-white rounded border border-slate-200 cursor-pointer">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50">
              <button onClick={() => navigate('/petugas/barang')} className="text-xs font-bold text-slate-500 flex items-center gap-1 hover:text-indigo-600 cursor-pointer">
                LIHAT SEMUA DATA BARANG <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Footer Copyright Area */}
        <div className="text-[10px] text-slate-400 flex justify-between mt-auto pt-4">
          <p>© 2026 SILELANG - Sistem Informasi Lelang Barang Sitaan</p>
          <p>Versi v2.4.0 (Production Build)</p>
        </div>
      </div>
      <ConfirmModal
        isOpen={isConfirmOpen}
        title="Konfirmasi Hapus"
        message="Yakin ingin menghapus barang ini?"
        onConfirm={handleDelete}
        onCancel={() => setIsConfirmOpen(false)}
        confirmText="Hapus"
      />
    </>
  );
}
