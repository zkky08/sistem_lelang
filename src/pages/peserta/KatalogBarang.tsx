import React, { useEffect, useState } from 'react';
import { Search, ChevronRight, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

export default function KatalogBarang() {
  const [barang, setBarang] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [kategoriFilter, setKategoriFilter] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchKatalog = async () => {
      try {
        const res = await api.get('/peserta/barang');
        setBarang(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchKatalog();
  }, []);

  const filtered = barang.filter(b => {
    return (
      (b.nama_barang.toLowerCase().includes(searchTerm.toLowerCase()) || 
       b.kode_barang.toLowerCase().includes(searchTerm.toLowerCase())) &&
      (kategoriFilter ? b.kategori === kategoriFilter : true)
    );
  });

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
      <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center shrink-0">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Katalog Barang Lelang</h2>
      </header>

      <div className="p-8 flex-1 overflow-y-auto w-full max-w-6xl mx-auto space-y-6">
        <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm flex gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Cari nama atau kode barang..." 
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className="border border-slate-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-indigo-500"
            value={kategoriFilter}
            onChange={e => setKategoriFilter(e.target.value)}
          >
            <option value="">Semua Kategori</option>
            <option value="Otomotif">Otomotif</option>
            <option value="Elektronik">Elektronik</option>
            <option value="Properti">Properti</option>
            <option value="Aksesoris">Aksesoris</option>
            <option value="Lainnya">Lainnya</option>
          </select>
        </div>

        {filtered.length === 0 ? (
           <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center flex flex-col items-center">
             <Store className="w-16 h-16 text-slate-200 mb-4" />
             <p className="text-slate-500 font-medium">Tidak ada barang lelang yang tersedia.</p>
           </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(item => (
              <div key={item.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                <div className="h-48 bg-slate-100 flex-shrink-0 relative">
                  {item.foto ? (
                    <img src={item.foto} alt={item.nama_barang} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">Tanpa Foto</div>
                  )}
                  <div className="absolute top-3 right-3 bg-indigo-600 text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm">
                    {item.lelang?.[0]?.status || 'AKTIF'}
                  </div>
                </div>
                
                <div className="p-5 flex-1 flex flex-col space-y-3">
                  <div>
                    <h3 className="font-bold text-slate-800 text-lg leading-tight line-clamp-1">{item.nama_barang}</h3>
                    <p className="text-[10px] font-mono text-slate-400 mt-1">{item.kode_barang} &bull; {item.kategori}</p>
                  </div>
                  
                  <div className="flex-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Harga Awal</p>
                    <p className="font-black text-slate-800 text-lg">Rp {Number(item.harga_awal).toLocaleString('id-ID')}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
                    <p className="text-[10px] text-slate-500">Berakhir: {new Date(item.lelang[0].tanggal_selesai).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit'})}</p>
                    <button 
                      onClick={() => navigate(`/peserta/barang/${item.id}`)}
                      className="w-full flex items-center justify-center gap-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white transition px-4 py-2 rounded-lg text-xs font-bold cursor-pointer"
                    >
                      <Eye className="w-4 h-4" /> Lihat Detail & Ikuti
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Temporary Store icon missing import fallback
import { Store } from 'lucide-react';
