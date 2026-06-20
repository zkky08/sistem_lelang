import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, TrendingUp } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import api from '../../services/api';

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalBarang: 0,
    diverifikasi: 0,
    lelangAktif: 0,
    totalPeserta: 0,
  });
  const [recentBarang, setRecentBarang] = useState<any[]>([]);
  const [activeLelang, setActiveLelang] = useState<any[]>([]);

  const fetchDashboardData = async () => {
    try {
      const [resBarang, resLelang, resUsers] = await Promise.all([
        api.get('/barang'),
        api.get('/lelang'),
        api.get('/users'),
      ]);
      const barangs = resBarang.data;
      const lelangs = resLelang.data;
      
      setStats({
        totalBarang: barangs.length,
        diverifikasi: barangs.filter((b: any) => b.status === 'DIVERIFIKASI').length,
        lelangAktif: lelangs.filter((l: any) => l.status === 'AKTIF').length,
        totalPeserta: resUsers.data.filter((u: any) => u.role === 'PESERTA').length,
      });

      setRecentBarang(barangs.filter((b: any) => b.status === 'MENUNGGU').slice(0, 5));
      setActiveLelang(lelangs.filter((l: any) => l.status === 'AKTIF').slice(0, 3));
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleCetakLaporan = () => {
    const doc = new jsPDF();
    doc.text('Laporan SILELANG - Sistem Informasi Lelang Barang Sitaan', 14, 15);
    doc.setFontSize(10);
    doc.text(`Total Barang: ${stats.totalBarang}`, 14, 25);
    doc.text(`Barang Diverifikasi: ${stats.diverifikasi}`, 14, 30);
    doc.text(`Lelang Aktif: ${stats.lelangAktif}`, 14, 35);
    doc.text(`Total Peserta: ${stats.totalPeserta}`, 14, 40);
    
    // AutoTable can be used if we need table data
    doc.save('Laporan-Lelang.pdf');
  };

  return (
    <>
      <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Dashboard Statistik</h2>
        <div className="flex items-center gap-4">
          <button onClick={handleCetakLaporan} className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg shadow-sm cursor-pointer hover:bg-indigo-700 transition">
            CETAK LAPORAN
          </button>
        </div>
      </header>
      
      <div className="p-8 flex-1 flex flex-col gap-6 overflow-y-auto">
        {/* Stat Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Barang</p>
            <p className="text-2xl font-bold text-slate-800">{stats.totalBarang}</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Diverifikasi</p>
            <p className="text-2xl font-bold text-slate-800">{stats.diverifikasi}</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Lelang Aktif</p>
            <p className="text-2xl font-bold text-indigo-600">{stats.lelangAktif}</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Peserta</p>
            <p className="text-2xl font-bold text-slate-800">{stats.totalPeserta}</p>
          </div>
        </div>

        {/* Main Visual Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Items Table */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-800">Antrian Verifikasi Barang</h3>
              <span className="text-[10px] bg-amber-100 text-amber-700 px-2 py-1 rounded font-bold uppercase">{recentBarang.length} Menunggu</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-[10px] uppercase text-slate-500 font-bold border-b border-slate-100">
                  <tr>
                    <th className="px-4 py-3">Kode</th>
                    <th className="px-4 py-3">Nama Barang</th>
                    <th className="px-4 py-3">Kategori</th>
                    <th className="px-4 py-3">Harga Awal</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="text-xs text-slate-600">
                  {recentBarang.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-4 text-center text-slate-400">Tidak ada data</td>
                    </tr>
                  )}
                  {recentBarang.map(item => (
                    <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-indigo-600">{item.kode_barang}</td>
                      <td className="px-4 py-3 font-medium">{item.nama_barang}</td>
                      <td className="px-4 py-3">{item.kategori}</td>
                      <td className="px-4 py-3">Rp {Number(item.harga_awal).toLocaleString('id-ID')}</td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => navigate('/admin/verifikasi')} className="text-indigo-600 font-bold hover:underline cursor-pointer">Verifikasi</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50">
              <button onClick={() => navigate('/admin/barang')} className="text-xs font-bold text-slate-500 flex items-center gap-1 hover:text-indigo-600 cursor-pointer">
                LIHAT SEMUA DATA <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Active Auction List */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
            <div className="p-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800">Lelang Berlangsung</h3>
            </div>
            <div className="flex-1 p-4 space-y-4">
              {activeLelang.length === 0 && (
                <div className="text-center text-xs text-slate-400 py-4">Tidak ada lelang aktif</div>
              )}
              {activeLelang.map(lelang => (
                <div key={lelang.id} className="p-3 bg-indigo-50 rounded-lg border border-indigo-100">
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-[10px] font-bold text-indigo-400 uppercase">Lelang #{lelang.id}</p>
                    <span className="px-2 py-0.5 bg-indigo-600 text-white text-[9px] font-bold rounded-full">LIVE</span>
                  </div>
                  <p className="text-xs font-bold text-slate-800 mb-1">{lelang.barang?.nama_barang}</p>
                  <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                    <span>Harga Awal</span>
                    <span className="text-indigo-700 font-bold">Rp {Number(lelang.barang?.harga_awal).toLocaleString('id-ID')}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 pt-0">
              <button onClick={() => navigate('/admin/lelang')} className="w-full py-2 border-2 border-slate-100 rounded-lg text-[10px] font-bold text-slate-400 hover:bg-slate-50 uppercase tracking-widest cursor-pointer transition">
                Jadwalkan Lelang Baru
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
    </>
  );
}
