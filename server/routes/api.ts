import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../../prisma/client.js';
import { authenticate, authorize } from '../middlewares/auth.js';
import { upload } from '../middlewares/upload.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'secret-key-lelang';

// AUTH
router.post('/auth/register', async (req, res) => {
  try {
    const { nama, email, password, no_hp, alamat, role } = req.body;
    const existing = await prisma.users.findUnique({ where: { email }});
    if (existing) return res.status(400).json({ message: 'Email already exists' });
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const userRole = role || 'PESERTA';
    const user = await prisma.users.create({
      data: { nama, email, password: hashedPassword, role: userRole, no_hp, alamat }
    });
    res.status(201).json({ message: 'User registered successfully', user });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.users.findUnique({ where: { email }});
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
    const { password: _, ...userWithoutPassword } = user;
    res.json({ token, user: userWithoutPassword });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/auth/logout', (req, res) => {
  res.json({ message: 'Logout successful' });
});

// DASHBOARD PETUGAS
router.get('/petugas/dashboard', authenticate, authorize(['PETUGAS']), async (req: any, res) => {
  try {
    const petugas_id = req.user.id;
    const barangs = await prisma.barang.findMany({
      where: { petugas_id },
      orderBy: { created_at: 'desc' }
    });

    const totalBarang = barangs.length;
    const menungguVerifikasi = barangs.filter(b => b.status === 'MENUNGGU').length;
    const diverifikasi = barangs.filter(b => b.status === 'DIVERIFIKASI').length;
    const terjual = barangs.filter(b => b.status === 'TERJUAL').length;
    const barangTerbaru = barangs.slice(0, 5);

    res.json({
      totalBarang,
      menungguVerifikasi,
      diverifikasi,
      terjual,
      barangTerbaru
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PETUGAS BARANG SPECIFIC ROUTES
router.get('/petugas/barang/:id', authenticate, authorize(['PETUGAS']), async (req: any, res) => {
  try {
    const barangId = parseInt(req.params.id);
    const barang = await prisma.barang.findUnique({ where: { id: barangId } });
    if (!barang || barang.petugas_id !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    res.json(barang);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/petugas/barang/:id', authenticate, authorize(['PETUGAS']), upload.single('foto'), async (req: any, res) => {
  try {
    const barangId = parseInt(req.params.id);
    const existingBarang = await prisma.barang.findUnique({ where: { id: barangId } });
    if (!existingBarang || existingBarang.petugas_id !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const { kode_barang, nama_barang, kategori, deskripsi, kondisi, harga_awal, status } = req.body;
    const dataToUpdate: any = { kode_barang, nama_barang, kategori, deskripsi, kondisi };
    if (status !== undefined) dataToUpdate.status = status;
    if (harga_awal !== undefined) dataToUpdate.harga_awal = parseFloat(harga_awal);
    if (req.file) dataToUpdate.foto = `/uploads/${req.file.filename}`;

    const barang = await prisma.barang.update({
      where: { id: barangId },
      data: dataToUpdate
    });
    res.json(barang);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/petugas/barang/:id', authenticate, authorize(['PETUGAS']), async (req: any, res) => {
  try {
    const barangId = parseInt(req.params.id);
    const barang = await prisma.barang.findUnique({ where: { id: barangId } });
    if (!barang || barang.petugas_id !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    await prisma.barang.delete({ where: { id: barangId } });
    res.json({ message: 'Deleted' });
  } catch(err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// USERS
router.get('/users', authenticate, authorize(['ADMIN']), async (req, res) => {
  const users = await prisma.users.findMany({ select: { id: true, nama: true, email: true, role: true, no_hp: true, alamat: true, created_at: true } });
  res.json(users);
});
router.post('/users', authenticate, authorize(['ADMIN']), async (req, res) => {
  try {
    const { nama, email, password, role, no_hp, alamat } = req.body;
    const existing = await prisma.users.findUnique({ where: { email }});
    if (existing) return res.status(400).json({ message: 'Email already exists' });
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.users.create({
      data: { nama, email, password: hashedPassword, role, no_hp, alamat }
    });
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});
router.put('/users/:id', authenticate, authorize(['ADMIN']), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { nama, email, role, no_hp, alamat, password } = req.body;
    let updateData: any = { nama, email, role, no_hp, alamat };
    if (password) {
        updateData.password = await bcrypt.hash(password, 10);
    }
    const user = await prisma.users.update({ where: { id }, data: updateData });
    res.json(user);
  } catch(err) {
    res.status(500).json({ error: 'Server error' });
  }
});
router.delete('/users/:id', authenticate, authorize(['ADMIN']), async (req, res) => {
  try {
    await prisma.users.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Deleted successfully' });
  } catch(err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// BARANG
router.get('/barang', authenticate, async (req, res) => {
  const barang = await prisma.barang.findMany({ include: { petugas: { select: { nama: true }} }});
  res.json(barang);
});

router.put('/admin/barang/:id/verifikasi', authenticate, authorize(['ADMIN']), async (req: any, res) => {
  try {
    const barangId = parseInt(req.params.id);
    const barang = await prisma.barang.findUnique({ where: { id: barangId } });
    
    if (!barang) {
      return res.status(404).json({ message: 'Barang tidak ditemukan' });
    }
    
    if (barang.status !== 'MENUNGGU') {
      return res.status(400).json({ message: 'Status barang bukan MENUNGGU' });
    }

    const updatedBarang = await prisma.barang.update({
      where: { id: barangId },
      data: { status: 'DIVERIFIKASI' }
    });
    
    res.json(updatedBarang);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/barang/:id', authenticate, async (req, res) => {
  const barang = await prisma.barang.findUnique({ where: { id: parseInt(req.params.id) } });
  res.json(barang);
});
router.post('/barang', authenticate, authorize(['ADMIN', 'PETUGAS']), upload.single('foto'), async (req: any, res) => {
  try {
    const { kode_barang, nama_barang, kategori, deskripsi, kondisi, harga_awal, status } = req.body;
    const petugas_id = req.user.id;
    const foto = req.file ? `/uploads/${req.file.filename}` : null;
    const barang = await prisma.barang.create({
      data: { kode_barang, nama_barang, kategori, deskripsi, kondisi, harga_awal: parseFloat(harga_awal), foto, status, petugas_id }
    });
    res.status(201).json(barang);
  } catch(err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});
router.put('/barang/:id', authenticate, authorize(['ADMIN', 'PETUGAS']), upload.single('foto'), async (req: any, res) => {
  try {
    const { kode_barang, nama_barang, kategori, deskripsi, kondisi, harga_awal, status } = req.body;
    
    const dataToUpdate: any = { kode_barang, nama_barang, kategori, deskripsi, kondisi, status };
    if (harga_awal !== undefined) dataToUpdate.harga_awal = parseFloat(harga_awal);
    if (req.file) dataToUpdate.foto = `/uploads/${req.file.filename}`;

    const barang = await prisma.barang.update({
      where: { id: parseInt(req.params.id) },
      data: dataToUpdate
    });
    res.json(barang);
  } catch(err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});
router.delete('/barang/:id', authenticate, authorize(['ADMIN', 'PETUGAS']), async (req: any, res) => {
  try {
    const barangId = parseInt(req.params.id);
    const role = req.user.role;
    
    if (role === 'PETUGAS') {
      const barang = await prisma.barang.findUnique({ where: { id: barangId } });
      if (!barang || barang.petugas_id !== req.user.id) {
        return res.status(403).json({ message: 'Forbidden' });
      }
    }

    await prisma.barang.delete({ where: { id: barangId } });
    res.json({ message: 'Deleted' });
  } catch(err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// LELANG
router.get('/lelang', authenticate, async (req, res) => {
  const lelang = await prisma.lelang.findMany({ include: { barang: true } });
  res.json(lelang);
});
router.post('/lelang', authenticate, authorize(['ADMIN', 'PETUGAS']), async (req, res) => {
  try {
    const { barang_id, tanggal_mulai, tanggal_selesai, status } = req.body;
    const lelang = await prisma.lelang.create({
      data: { barang_id: parseInt(barang_id), tanggal_mulai: new Date(tanggal_mulai), tanggal_selesai: new Date(tanggal_selesai), status }
    });
    // Update barang status if lelang is active
    if (status === 'AKTIF') {
        await prisma.barang.update({ where: { id: parseInt(barang_id) }, data: { status: 'DILELANG' }});
    }
    res.status(201).json(lelang);
  } catch(err) {
    res.status(500).json({ error: 'Server error' });
  }
});
router.put('/lelang/:id', authenticate, authorize(['ADMIN', 'PETUGAS']), async (req, res) => {
  try {
    const { status, tanggal_selesai } = req.body;
    const id = parseInt(req.params.id);
    const lelang = await prisma.lelang.update({ where: { id }, data: { status, tanggal_selesai: tanggal_selesai ? new Date(tanggal_selesai) : undefined }});
    // If SELESAI, we could check for highest penawaran and set barang status to TERJUAL. Let's do that simply if it's SELESAI.
    if (status === 'SELESAI') {
      await prisma.barang.update({ where: { id: lelang.barang_id }, data: { status: 'TERJUAL' }});
    }
    res.json(lelang);
  } catch(err) {
    res.status(500).json({ error: 'Server error' });
  }
});
router.delete('/lelang/:id', authenticate, authorize(['ADMIN']), async (req, res) => {
  try {
    await prisma.lelang.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Deleted' });
  } catch(err) {
    res.status(500).json({ error: 'Server error' });
  }
});

import { closeLelang } from '../cron';

router.put('/admin/lelang/:id/tutup', authenticate, authorize(['ADMIN']), async (req: any, res) => {
  try {
    const id = parseInt(req.params.id);
    const lelang = await prisma.lelang.findUnique({
      where: { id },
      include: {
        barang: true,
        penawaran: {
          orderBy: { nominal: 'desc' },
          take: 1
        }
      }
    });

    if (!lelang || lelang.status !== 'AKTIF') {
      return res.status(400).json({ message: 'Lelang tidak aktif atau tidak ditemukan' });
    }

    await closeLelang(lelang);
    res.json({ message: 'Lelang berhasil ditutup' });
  } catch(err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/admin/hasil-lelang', authenticate, authorize(['ADMIN']), async (req, res) => {
  try {
    const hasil = await prisma.pemenangLelang.findMany({
      include: {
        barang: true,
        peserta: { select: { nama: true, email: true } },
      },
      orderBy: { created_at: 'desc' }
    });
    res.json(hasil);
  } catch(err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PENAWARAN
router.get('/penawaran', authenticate, async (req, res) => {
  const penawaran = await prisma.penawaran.findMany({ include: { peserta: { select: { nama: true }}, lelang: { include: { barang: { select: { nama_barang: true }} } } } });
  res.json(penawaran);
});

// ==========================================
// PESERTA ROUTES
// ==========================================

router.get('/peserta/dashboard', authenticate, authorize(['PESERTA']), async (req: any, res) => {
  try {
    const userId = req.user.id;
    
    // Total penawaran
    const totalPenawaran = await prisma.penawaran.count({ where: { peserta_id: userId } });
    
    // Lelang Aktif
    const lelangAktif = await prisma.lelang.count({ where: { status: 'AKTIF' } });
    
    // Total Nilai Penawaran
    const penawaranAgg = await prisma.penawaran.aggregate({
      where: { peserta_id: userId },
      _sum: { nominal: true }
    });
    const totalNilaiPenawaran = Number(penawaranAgg._sum.nominal || 0);

    // Barang Dimenangkan
    const barangDimenangkan = await prisma.pemenangLelang.count({
      where: { peserta_id: userId }
    });

    res.json({
      totalPenawaranSaya: totalPenawaran,
      lelangAktif,
      barangDimenangkan,
      totalNilaiPenawaran
    });
  } catch(err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/peserta/barang', authenticate, authorize(['PESERTA']), async (req, res) => {
  try {
    const barang = await prisma.barang.findMany({
      where: { status: 'DILELANG' },
      include: {
        lelang: {
          where: { status: 'AKTIF' }
        }
      }
    });
    // Filter only those that actually have an active lelang
    const dilelang = barang.filter(b => b.lelang && b.lelang.length > 0);
    res.json(dilelang);
  } catch(err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/peserta/barang/:id', authenticate, authorize(['PESERTA']), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const barang = await prisma.barang.findUnique({
      where: { id },
      include: {
        lelang: {
          where: { status: 'AKTIF' }
        }
      }
    });

    if (!barang) return res.status(404).json({ message: 'Not found' });
    
    let highestBid = 0;
    if (barang.lelang && barang.lelang.length > 0) {
      const activeLelangId = barang.lelang[0].id;
      const hb = await prisma.penawaran.findFirst({
        where: { lelang_id: activeLelangId },
        orderBy: { nominal: 'desc' }
      });
      if (hb) highestBid = Number(hb.nominal);
    }

    res.json({
      ...barang,
      highestBid
    });
  } catch(err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/peserta/penawaran', authenticate, authorize(['PESERTA']), async (req: any, res) => {
  try {
    const userId = req.user.id;
    const { lelang_id, nominal } = req.body;
    
    const lelang = await prisma.lelang.findUnique({ 
      where: { id: parseInt(lelang_id) },
      include: { barang: true }
    });

    if (!lelang || lelang.status !== 'AKTIF') {
      return res.status(400).json({ message: 'Lelang tidak aktif' });
    }

    if (Number(nominal) <= Number(lelang.barang.harga_awal)) {
      return res.status(400).json({ message: 'Nominal harus lebih besar dari harga awal' });
    }

    const hb = await prisma.penawaran.findFirst({
      where: { lelang_id: lelang.id },
      orderBy: { nominal: 'desc' }
    });

    if (hb && Number(nominal) <= Number(hb.nominal)) {
      return res.status(400).json({ message: 'Nominal harus lebih besar dari penawaran tertinggi saat ini' });
    }

    const penawaran = await prisma.penawaran.create({
      data: {
        lelang_id: lelang.id,
        peserta_id: userId,
        nominal: parseFloat(nominal)
      }
    });

    res.status(201).json(penawaran);
  } catch(err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/peserta/riwayat', authenticate, authorize(['PESERTA']), async (req: any, res) => {
  try {
    const userId = req.user.id;
    const penawaran = await prisma.penawaran.findMany({
      where: { peserta_id: userId },
      include: {
        lelang: {
          include: { 
            barang: true,
            penawaran: { orderBy: { nominal: 'desc' }, take: 1 } 
          }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    const riwayat = penawaran.map(p => {
      let status = 'MENUNGGU';
      if (p.lelang.status === 'SELESAI') {
        if (p.lelang.penawaran[0] && p.lelang.penawaran[0].id === p.id) {
          status = 'MENANG';
        } else {
          status = 'KALAH';
        }
      } else if (p.lelang.penawaran[0] && p.lelang.penawaran[0].nominal > p.nominal) {
        // even if not finished, if someone outbid
        status = 'KALAH SAING';
      }

      return {
        ...p,
        status_penawaran: status
      }
    });

    res.json(riwayat);
  } catch(err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/peserta/pemenang', authenticate, authorize(['PESERTA']), async (req: any, res) => {
  try {
    const userId = req.user.id;
    const won = await prisma.pemenangLelang.findMany({
      where: { peserta_id: userId },
      include: {
        barang: true,
        lelang: true
      },
      orderBy: { created_at: 'desc' }
    });
    
    // Map it to match what frontend expects
    const mappedWon = won.map(w => ({
      lelang: w.lelang,
      barang: w.barang,
      harga_menang: w.harga_menang,
      tanggal_menang: w.created_at
    }));

    res.json(mappedWon);
  } catch(err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/peserta/profile', authenticate, authorize(['PESERTA']), async (req: any, res) => {
  try {
    const userId = req.user.id;
    const { nama, email, no_hp, alamat, password } = req.body;
    let updateData: any = { nama, email, no_hp, alamat };
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }
    const user = await prisma.users.update({ where: { id: userId }, data: updateData });
    res.json(user);
  } catch(err) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
