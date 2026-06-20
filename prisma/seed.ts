import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  await prisma.users.upsert({
    where: { email: 'admin@lelang.com' },
    update: {},
    create: {
      email: 'admin@lelang.com',
      nama: 'Administrator',
      password: hashedPassword,
      role: 'ADMIN',
      alamat: 'Kantor Pusat',
      no_hp: '081234567890'
    },
  });

  const hashedPetugasPassword = await bcrypt.hash('petugas123', 10);

  await prisma.users.upsert({
    where: { email: 'petugas@lelang.com' },
    update: {},
    create: {
      email: 'petugas@lelang.com',
      nama: 'Petugas Lelang',
      password: hashedPetugasPassword,
      role: 'PETUGAS',
      alamat: 'Kantor Cabang',
      no_hp: '081234567891'
    },
  });

  console.log('Petugas seeded: petugas@lelang.com / petugas123');

  const hashedPesertaPassword = await bcrypt.hash('peserta123', 10);
  await prisma.users.upsert({
    where: { email: 'peserta@lelang.com' },
    update: {},
    create: {
      email: 'peserta@lelang.com',
      nama: 'Peserta Lelang',
      password: hashedPesertaPassword,
      role: 'PESERTA',
      alamat: 'Jl. Pemuda No. 12',
      no_hp: '081234567892'
    },
  });
  console.log('Peserta seeded: peserta@lelang.com / peserta123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
