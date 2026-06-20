import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Trophy } from 'lucide-react';

export default function Pemenang() {
  const [wonBarang, setWonBarang] = useState<any[]>([]);

  useEffect(() => {
    const fetchPemenang = async () => {
      try {
        const res = await api.get('/peserta/pemenang');
        setWonBarang(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchPemenang();
  }, []);

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
       <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center shrink-0">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Barang yang Dimenangkan</h2>
      </header>

      <div className="p-8 flex-1 overflow-y-auto w-full max-w-5xl mx-auto space-y-6">
        
        {wonBarang.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-16 text-center flex flex-col items-center">
            <Trophy className="w-16 h-16 text-slate-200 mb-4" />
            <p className="text-slate-500 font-medium">Anda belum memenangkan barang di lelang manapun.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {wonBarang.map(item => (
              <div key={item.lelang.id} className="bg-white rounded-xl shadow-sm border border-emerald-200 overflow-hidden flex flex-col relative">
                <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg">
                  MENANG
                </div>
                <div className="p-6 flex items-start gap-4">
                  {item.barang.foto ? (
                    <img src={item.barang.foto} alt={item.barang.nama_barang} className="w-20 h-20 object-cover rounded-lg border border-slate-100" />
                  ) : (
                    <div className="w-20 h-20 bg-slate-100 rounded-lg flex items-center justify-center text-[10px] text-slate-400">Tanpa Foto</div>
                  )}
                  
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-800 text-lg leading-tight mb-2 pr-12">{item.barang.nama_barang}</h3>
                    <p className="text-[10px] font-mono text-slate-400 mb-3">{item.barang.kode_barang}</p>
                    
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Harga Beli Lunas / Menang</p>
                      <p className="text-sm font-black text-emerald-600">Rp {Number(item.harga_menang).toLocaleString('id-ID')}</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-emerald-50 px-6 py-3 border-t border-emerald-100 flex justify-between items-center">
                  <p className="text-xs text-emerald-700 font-medium">Tgl Menang: {new Date(item.tanggal_menang).toLocaleDateString('id-ID')}</p>
                  <span className="text-[10px] font-bold text-white bg-indigo-500 px-2 py-1 rounded">MENUNGGU PEMBAYARAN</span>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
