import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import ConfirmModal from '../../components/ConfirmModal';

export default function Verifikasi() {
  const [barang, setBarang] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const fetchMenunggu = async () => {
    try {
      const res = await api.get('/barang');
      const filtered = res.data.filter((b: any) => b.status === 'MENUNGGU');
      setBarang(filtered);
    } catch (err) {
      toast.error('Gagal mengambil data antrian verifikasi');
    }
  };

  useEffect(() => {
    fetchMenunggu();
  }, []);

  const openVerifyModal = (id: number) => {
    setSelectedId(id);
    setIsModalOpen(true);
  };

  const handleVerifikasi = async () => {
    if (!selectedId) return;
    try {
      await api.put(`/admin/barang/${selectedId}/verifikasi`);
      toast.success('Barang berhasil diverifikasi');
      fetchMenunggu();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal memverifikasi barang');
    } finally {
      setIsModalOpen(false);
      setSelectedId(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Antrian Verifikasi Barang</h2>
      </header>

      <div className="p-8 flex-1 overflow-y-auto bg-slate-50">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-xl">
            <h3 className="text-sm font-bold text-slate-800">Daftar Barang Menunggu Verifikasi</h3>
            <span className="text-[10px] bg-amber-100 text-amber-700 px-2 py-1 rounded font-bold uppercase">{barang.length} Menunggu</span>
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
                {barang.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400">Semua barang sudah diverifikasi</td>
                  </tr>
                ) : (
                  barang.map(item => (
                    <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-indigo-600">{item.kode_barang}</td>
                      <td className="px-4 py-3 font-medium">{item.nama_barang}</td>
                      <td className="px-4 py-3">{item.kategori}</td>
                      <td className="px-4 py-3">Rp {Number(item.harga_awal).toLocaleString('id-ID')}</td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => openVerifyModal(item.id)} className="px-3 py-1.5 bg-indigo-50 text-indigo-700 font-bold rounded hover:bg-indigo-600 hover:text-white transition">
                          Verifikasi
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <ConfirmModal
        isOpen={isModalOpen}
        title="Konfirmasi Verifikasi"
        message="Apakah Anda yakin ingin memverifikasi barang ini?"
        onConfirm={handleVerifikasi}
        onCancel={() => setIsModalOpen(false)}
        confirmText="Verifikasi"
      />
    </div>
  );
}
