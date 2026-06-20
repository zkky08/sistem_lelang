import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { History, Tag } from 'lucide-react';

export default function RiwayatPenawaran() {
  const [riwayat, setRiwayat] = useState<any[]>([]);

  useEffect(() => {
    const fetchRiwayat = async () => {
      try {
        const res = await api.get('/peserta/riwayat');
        setRiwayat(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchRiwayat();
  }, []);

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
      <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center shrink-0">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Riwayat Penawaran</h2>
      </header>
      
      <div className="p-8 flex-1 overflow-y-auto w-full max-w-5xl mx-auto">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
           <div className="overflow-x-auto">
             <table className="w-full text-left">
               <thead className="bg-slate-50 text-[10px] uppercase text-slate-500 font-bold border-b border-slate-100">
                 <tr>
                   <th className="px-6 py-4">Tanggal</th>
                   <th className="px-6 py-4">Barang</th>
                   <th className="px-6 py-4">Status Lelang</th>
                   <th className="px-6 py-4 text-right">Nominal Penawaran</th>
                   <th className="px-6 py-4 text-center">Status Anda</th>
                 </tr>
               </thead>
               <tbody className="text-xs text-slate-600">
                 {riwayat.length === 0 && (
                   <tr>
                     <td colSpan={5} className="px-6 py-12 text-center">
                       <History className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                       <p className="text-slate-500 font-medium">Belum ada riwayat penawaran.</p>
                     </td>
                   </tr>
                 )}
                 {riwayat.map(item => (
                   <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50">
                     <td className="px-6 py-4 whitespace-nowrap">{new Date(item.created_at).toLocaleString('id-ID')}</td>
                     <td className="px-6 py-4 font-bold text-slate-800">{item.lelang.barang.nama_barang}</td>
                     <td className="px-6 py-4">
                       <span className={`px-2 py-1 rounded text-[10px] font-bold ${
                         item.lelang.status === 'AKTIF' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'
                       }`}>
                         {item.lelang.status}
                       </span>
                     </td>
                     <td className="px-6 py-4 text-right font-black text-slate-700">Rp {Number(item.nominal).toLocaleString('id-ID')}</td>
                     <td className="px-6 py-4 text-center">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold ${
                         item.status_penawaran === 'MENANG' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' :
                         item.status_penawaran === 'KALAH SAING' || item.status_penawaran === 'KALAH' ? 'bg-red-50 text-red-600 border border-red-100' :
                         'bg-amber-100 text-amber-700 border border-amber-200'
                       }`}>
                         {item.status_penawaran}
                       </span>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
        </div>
      </div>
    </div>
  );
}
