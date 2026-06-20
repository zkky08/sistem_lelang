import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import ModalTambahBarang from '../../components/ModalTambahBarang';
import ConfirmModal from '../../components/ConfirmModal';

export default function Barang() {
  const [barang, setBarang] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  
  const fetchBarang = async () => {
    try {
      const res = await api.get('/barang');
      setBarang(res.data);
    } catch (err) {
      toast.error('Gagal mengambil data barang');
    }
  };

  useEffect(() => {
    fetchBarang();
  }, []);

  const openDeleteConfirm = (id: number) => {
    setSelectedId(id);
    setIsConfirmOpen(true);
  };

  const handleDelete = async () => {
    if (!selectedId) return;
    try {
      await api.delete(`/barang/${selectedId}`);
      toast.success('Barang berhasil dihapus');
      fetchBarang();
    } catch (err) {
      toast.error('Gagal menghapus barang');
    } finally {
      setIsConfirmOpen(false);
      setSelectedId(null);
    }
  };

  const filteredBarang = barang.filter(b => 
    b.nama_barang.toLowerCase().includes(search.toLowerCase()) &&
    (statusFilter ? b.status === statusFilter : true)
  );

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {showModal && (
        <ModalTambahBarang 
          onClose={() => setShowModal(false)} 
          onSuccess={() => {
            setShowModal(false);
            fetchBarang();
          }} 
        />
      )}
      <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Data Barang Sitaan</h2>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg shadow-sm hover:bg-indigo-700 transition cursor-pointer">
          <Plus className="w-4 h-4" /> Tambah Barang
        </button>
      </header>

      <div className="p-8 flex-1 overflow-y-auto bg-slate-50">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-4">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Cari nama barang..." 
                className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select 
              className="px-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">Semua Status</option>
              <option value="MENUNGGU">MENUNGGU</option>
              <option value="DIVERIFIKASI">DIVERIFIKASI</option>
              <option value="DILELANG">DILELANG</option>
              <option value="TERJUAL">TERJUAL</option>
            </select>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-[10px] uppercase text-slate-500 font-bold border-b border-slate-100">
                <tr>
                  <th className="px-4 py-3">Kode</th>
                  <th className="px-4 py-3">Nama Barang</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3">Harga Awal</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="text-xs text-slate-600">
                {filteredBarang.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-400">Tidak ada data ditemukan</td>
                  </tr>
                ) : (
                  filteredBarang.map(item => (
                    <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-indigo-600">{item.kode_barang}</td>
                      <td className="px-4 py-3 font-medium">
                        {item.foto && <img src={item.foto} alt={item.nama_barang} className="w-10 h-10 object-cover inline-block mr-2 rounded" />}
                        {item.nama_barang}
                      </td>
                      <td className="px-4 py-3">{item.kategori}</td>
                      <td className="px-4 py-3">Rp {Number(item.harga_awal).toLocaleString('id-ID')}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 text-[10px] font-bold rounded uppercase ${
                          item.status === 'MENUNGGU' ? 'bg-amber-100 text-amber-700' :
                          item.status === 'DIVERIFIKASI' ? 'bg-blue-100 text-blue-700' :
                          item.status === 'DILELANG' ? 'bg-indigo-100 text-indigo-700' :
                          'bg-emerald-100 text-emerald-700'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right flex items-center justify-end gap-2">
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
        message="Yakin ingin menghapus barang ini?"
        onConfirm={handleDelete}
        onCancel={() => setIsConfirmOpen(false)}
        confirmText="Hapus"
      />
    </div>
  );
}
