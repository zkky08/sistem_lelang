import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function HasilLelang() {
  const [hasil, setHasil] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchHasil = async () => {
    try {
      const res = await api.get('/admin/hasil-lelang');
      setHasil(res.data);
    } catch (error) {
      toast.error('Gagal mengambil data hasil lelang');
    }
  };

  useEffect(() => {
    fetchHasil();
  }, []);

  const filtered = hasil.filter(h => 
    h.barang?.nama_barang?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.peserta?.nama?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginatedData = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Hasil Lelang</h2>
        <div className="relative w-64">
          <input
            type="text"
            placeholder="Cari barang atau pemenang..."
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </div>
      </header>
      
      <div className="p-8 flex-1 overflow-y-auto bg-slate-50">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-[10px] uppercase text-slate-500 font-bold border-b border-slate-100">
                <tr>
                  <th className="px-4 py-3">Barang</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3">Pemenang</th>
                  <th className="px-4 py-3">Email Pemenang</th>
                  <th className="px-4 py-3">Harga Menang</th>
                  <th className="px-4 py-3">Tanggal Menang</th>
                </tr>
              </thead>
              <tbody className="text-xs text-slate-600">
                {paginatedData.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-400">Tidak ada hasil lelang</td>
                  </tr>
                ) : (
                  paginatedData.map(item => (
                    <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium">{item.barang?.nama_barang}</td>
                      <td className="px-4 py-3">{item.barang?.kategori}</td>
                      <td className="px-4 py-3 font-medium">{item.peserta?.nama}</td>
                      <td className="px-4 py-3">{item.peserta?.email}</td>
                      <td className="px-4 py-3 text-emerald-600 font-bold">Rp {Number(item.harga_menang).toLocaleString('id-ID')}</td>
                      <td className="px-4 py-3">{new Date(item.created_at).toLocaleString('id-ID')}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {totalPages > 1 && (
            <div className="bg-slate-50 border-t border-slate-100 px-4 py-3 flex items-center justify-between">
              <p className="text-xs text-slate-500">
                Halaman {currentPage} dari {totalPages}
              </p>
              <div className="flex gap-1">
                <button 
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 bg-white border border-slate-200 rounded text-xs font-bold text-slate-600 disabled:opacity-50"
                >
                  Prev
                </button>
                <button 
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 bg-white border border-slate-200 rounded text-xs font-bold text-slate-600 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
