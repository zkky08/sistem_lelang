import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import ModalTambahLelang from '../../components/ModalTambahLelang';
import ConfirmModal from '../../components/ConfirmModal';

export default function Lelang() {
  const [lelang, setLelang] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const [isTutupConfirmOpen, setIsTutupConfirmOpen] = useState(false);
  const [selectedTutupId, setSelectedTutupId] = useState<number | null>(null);

  const fetchLelang = async () => {
    try {
      const res = await api.get('/lelang');
      setLelang(res.data);
    } catch (error) {
      toast.error('Gagal mengambil data lelang');
    }
  };

  useEffect(() => {
    fetchLelang();
  }, []);

  const openDeleteConfirm = (id: number) => {
    setSelectedId(id);
    setIsConfirmOpen(true);
  };

  const handleDelete = async () => {
    if(!selectedId) return;
    try {
      await api.delete(`/lelang/${selectedId}`);
      toast.success('Jadwal Lelang berhasil dihapus');
      fetchLelang();
    } catch (error) {
      toast.error('Gagal menghapus lelang');
    } finally {
      setIsConfirmOpen(false);
      setSelectedId(null);
    }
  };

  const openTutupConfirm = (id: number) => {
    setSelectedTutupId(id);
    setIsTutupConfirmOpen(true);
  };

  const handleTutup = async () => {
    if(!selectedTutupId) return;
    try {
      await api.put(`/admin/lelang/${selectedTutupId}/tutup`);
      toast.success('Lelang berhasil ditutup');
      fetchLelang();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal menutup lelang');
    } finally {
      setIsTutupConfirmOpen(false);
      setSelectedTutupId(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {showModal && (
        <ModalTambahLelang 
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            setShowModal(false);
            fetchLelang();
          }}
        />
      )}
      <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Jadwal Lelang</h2>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg shadow-sm hover:bg-indigo-700 transition cursor-pointer">
          <Plus className="w-4 h-4" /> Tambah Jadwal
        </button>
      </header>
      
      <div className="p-8 flex-1 overflow-y-auto bg-slate-50">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-[10px] uppercase text-slate-500 font-bold border-b border-slate-100">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Barang</th>
                  <th className="px-4 py-3">Mulai</th>
                  <th className="px-4 py-3">Selesai</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="text-xs text-slate-600">
                {lelang.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-400">Tidak ada jadwal lelang</td>
                  </tr>
                ) : (
                  lelang.map(item => (
                    <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono">#{item.id}</td>
                      <td className="px-4 py-3 font-medium">{item.barang?.nama_barang}</td>
                      <td className="px-4 py-3">{new Date(item.tanggal_mulai).toLocaleString('id-ID')}</td>
                      <td className="px-4 py-3">{new Date(item.tanggal_selesai).toLocaleString('id-ID')}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 text-[10px] font-bold rounded uppercase ${
                          item.status === 'AKTIF' ? 'bg-indigo-100 text-indigo-700' :
                          item.status === 'SELESAI' ? 'bg-emerald-100 text-emerald-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right flex items-center justify-end gap-2">
                        {item.status === 'AKTIF' && (
                          <button onClick={() => openTutupConfirm(item.id)} className="px-3 py-1 bg-red-50 text-red-700 hover:bg-red-600 hover:text-white rounded border border-red-200 cursor-pointer text-xs font-bold transition">
                            Tutup Lelang
                          </button>
                        )}
                        <button onClick={() => openDeleteConfirm(item.id)} className="p-1.5 text-slate-400 hover:text-red-600 bg-white rounded border border-slate-200 cursor-pointer">
                          <Trash2 className="w-4 h-4" />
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
        isOpen={isConfirmOpen}
        title="Konfirmasi Hapus"
        message="Yakin ingin menghapus jadwal lelang ini?"
        onConfirm={handleDelete}
        onCancel={() => setIsConfirmOpen(false)}
        confirmText="Hapus"
      />
      <ConfirmModal
        isOpen={isTutupConfirmOpen}
        title="Konfirmasi Penutupan Lelang"
        message="Apakah Anda yakin ingin menutup lelang ini?"
        onConfirm={handleTutup}
        onCancel={() => setIsTutupConfirmOpen(false)}
        confirmText="Tutup Lelang"
      />
    </div>
  );
}
