/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AdminLayout from './layouts/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import Barang from './pages/admin/Barang';
import Verifikasi from './pages/admin/Verifikasi';
import Lelang from './pages/admin/Lelang';
import HasilLelang from './pages/admin/HasilLelang';
import Users from './pages/admin/Users';
import Login from './pages/auth/Login';
import ProtectedRoute from './components/ProtectedRoute';

import PetugasLayout from './layouts/PetugasLayout';
import PetugasDashboard from './pages/petugas/Dashboard';
import PetugasBarang from './pages/petugas/Barang';
import TambahBarang from './pages/petugas/TambahBarang';
import DetailBarang from './pages/petugas/DetailBarang';
import EditBarang from './pages/petugas/EditBarang';
import Profil from './pages/petugas/Profil';

import PesertaLayout from './layouts/PesertaLayout';
import PesertaDashboard from './pages/peserta/Dashboard';
import KatalogBarang from './pages/peserta/KatalogBarang';
import DetailBarangPeserta from './pages/peserta/DetailBarang';
import RiwayatPenawaran from './pages/peserta/Riwayat';
import BarangDimenangkan from './pages/peserta/Pemenang';
import ProfilPeserta from './pages/peserta/Profil';

export default function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        
        {/* Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="barang" element={<Barang />} />
            <Route path="verifikasi" element={<Verifikasi />} />
            <Route path="lelang" element={<Lelang />} />
            <Route path="hasil-lelang" element={<HasilLelang />} />
            <Route path="users" element={<Users />} />
          </Route>
        </Route>

        {/* Petugas Routes */}
        <Route element={<ProtectedRoute allowedRoles={['PETUGAS']} />}>
          <Route path="/petugas" element={<PetugasLayout />}>
            <Route index element={<PetugasDashboard />} />
            <Route path="barang" element={<PetugasBarang />} />
            <Route path="barang/tambah" element={<TambahBarang />} />
            <Route path="barang/:id" element={<DetailBarang />} />
            <Route path="barang/edit/:id" element={<EditBarang />} />
            <Route path="profil" element={<Profil />} />
          </Route>
        </Route>

        {/* Peserta Routes */}
        <Route element={<ProtectedRoute allowedRoles={['PESERTA']} />}>
          <Route path="/peserta" element={<PesertaLayout />}>
            <Route index element={<PesertaDashboard />} />
            <Route path="barang" element={<KatalogBarang />} />
            <Route path="barang/:id" element={<DetailBarangPeserta />} />
            <Route path="riwayat" element={<RiwayatPenawaran />} />
            <Route path="pemenang" element={<BarangDimenangkan />} />
            <Route path="profil" element={<ProfilPeserta />} />
          </Route>
        </Route>
      </Routes>
    </>
  );
}
