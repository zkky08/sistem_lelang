import React, { useEffect, useState } from 'react';
import { Package, Activity, Trophy, DollarSign } from 'lucide-react';
import api from '../../services/api';

export default function PesertaDashboard() {
  const [stats, setStats] = useState({
    totalPenawaranSaya: 0,
    lelangAktif: 0,
    barangDimenangkan: 0,
    totalNilaiPenawaran: 0
  });

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/peserta/dashboard');
        setStats(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchDashboard();
  }, []);

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
      <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center shrink-0">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Dashboard Peserta</h2>
      </header>

      <div className="p-8 flex-1 overflow-y-auto w-full max-w-6xl mx-auto space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
                <Activity className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Lelang Aktif</p>
                <h3 className="text-2xl font-black text-slate-800">{stats.lelangAktif}</h3>
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-auto">Jumlah lelang saat ini</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                <Package className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Penawaran</p>
                <h3 className="text-2xl font-black text-slate-800">{stats.totalPenawaranSaya}</h3>
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-auto">Riwayat penawaran diajukan</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
                <Trophy className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Dimenangkan</p>
                <h3 className="text-2xl font-black text-slate-800">{stats.barangDimenangkan}</h3>
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-auto">Barang berhasil dimenangkan</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
                <DollarSign className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Nilai</p>
                <h3 className="text-lg font-black text-slate-800 whitespace-nowrap overflow-hidden text-ellipsis">
                  Rp {stats.totalNilaiPenawaran.toLocaleString('id-ID')}
                </h3>
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-auto">Nominal seluruh penawaran</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 flex flex-col items-center justify-center text-center">
          <Trophy className="w-16 h-16 text-indigo-200 mb-4" />
          <h3 className="text-xl font-bold text-slate-800 mb-2">Selamat Datang di Portal Lelang!</h3>
          <p className="text-sm text-slate-500 max-w-md">Jelajahi katalog barang sitaan kami dan ajukan penawaran terbaik Anda. Pastikan untuk selalu memantau status penawaran Anda.</p>
        </div>
      </div>
    </div>
  );
}
