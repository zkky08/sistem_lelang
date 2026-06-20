import React, { useEffect, useState } from 'react';
import { Plus, Search, Trash2, Edit2, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import ModalTambahBarang from '../../components/ModalTambahBarang';
import ConfirmModal from '../../components/ConfirmModal';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';

export default function PetugasBarang() {
  const [barang, setBarang] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  
  const fetchBarang = async () => {
    try {
      const res = await api.get('/barang');
      // For Petugas, maybe the API returned all. Let's filter to their own.
      const myBarang = res.data.filter((b: any) => b.petugas_id === user?.id);
      setBarang(myBarang);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchBarang();
  }, [user]);

  const openDeleteConfirm = (id: number) => {
    setSelectedId(id);
    setIsConfirmOpen(true);
  };

  const handleDelete = async () => {
    if (!selectedId) return;
    try {
      await api.delete(`/petugas/barang/${selectedId}`);
      toast.success('Data berhasil dihapus');
      fetchBarang();
    } catch (err) {
      toast.error('Gagal menghapus data');
    } finally {
      setIsConfirmOpen(false);
      setSelectedId(null);
    }
  };

  const filteredBarang = barang.filter(b => {
    return (b.nama_barang.toLowerCase().includes(searchTerm.toLowerCase()) || 
           b.kode_barang.toLowerCase().includes(searchTerm.toLowerCase())) &&
           (statusFilter ? b.status === statusFilter : true);
  });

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
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Data Barang Sitaan Saya</h2>
        <button onClick={() => navigate('/petugas/barang/tambah')} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg shadow-sm hover:bg-indigo-700 transition cursor-pointer">
          <Plus className="w-4 h-4" /> Tambah Barang
        </button>
      </header>
      
      <div className="p-8 flex-1 overflow-y-auto">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="p-4 border-b border-slate-100 flex gap-4">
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
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="">Semua Status</option>
              <option value="MENUNGGU">Menunggu</option>
              <option value="DIVERIFIKASI">Diverifikasi</option>
              <option value="DILELANG">Dilelang</option>
              <option value="TERJUAL">Terjual</option>
            </select>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-[10px] uppercase text-slate-500 font-bold border-b border-slate-100">
                <tr>
                  <th className="px-4 py-3">Kode Barang</th>
                  <th className="px-4 py-3">Info Barang</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3">Harga Awal</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="text-xs text-slate-600">
                {filteredBarang.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-400">Tidak ada data barang ditemukan.</td>
                  </tr>
                )}
                {/* We map the data */}
                {filteredBarang.map(item => (
                  <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-indigo-600">{item.kode_barang}</td>
                    <td className="px-4 py-3 font-medium flex items-center">
                      {item.foto && <img src={item.foto} alt={item.nama_barang} className="w-10 h-10 object-cover inline-block mr-3 rounded shadow-sm border border-slate-100" />}
                      <div>
                        {item.nama_barang}
                        <p className="text-[10px] text-slate-400 font-normal truncate max-w-[150px]">{item.deskripsi}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">{item.kategori}</td>
                    <td className="px-4 py-3">Rp {Number(item.harga_awal).toLocaleString('id-ID')}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-1 rounded text-[10px] font-bold ${
                        item.status === 'MENUNGGU' ? 'bg-amber-100 text-amber-700' :
                        item.status === 'DIVERIFIKASI' ? 'bg-emerald-100 text-emerald-700' :
                        item.status === 'DILELANG' ? 'bg-blue-100 text-blue-700' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {item.status}
                      </span>
                    </td>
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
        </div>
      </div>
      <ConfirmModal
        isOpen={isConfirmOpen}
        title="Konfirmasi Hapus"
        message="Yakin ingin menghapus data ini?"
        onConfirm={handleDelete}
        onCancel={() => setIsConfirmOpen(false)}
        confirmText="Hapus"
      />
    </div>
  );
}
