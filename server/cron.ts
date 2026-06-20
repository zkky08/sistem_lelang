import cron from 'node-cron';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export function startCron() {
  // Check every minute
  cron.schedule('* * * * *', async () => {
    try {
      console.log('Running auction closer cron job...');
      const now = new Date();
      
      const expiredLelangs = await prisma.lelang.findMany({
        where: {
          status: 'AKTIF',
          tanggal_selesai: {
            lte: now
          }
        },
        include: {
          barang: true,
          penawaran: {
            orderBy: { nominal: 'desc' },
            take: 1
          }
        }
      });

      for (const lelang of expiredLelangs) {
        await closeLelang(lelang);
      }
      if(expiredLelangs.length > 0) {
        console.log(`Successfully closed ${expiredLelangs.length} auctions.`);
      }
    } catch(err) {
      console.error('Error in cron job', err);
    }
  });
}

export async function closeLelang(lelang: any) {
  // If there's a winner
  if (lelang.penawaran && lelang.penawaran.length > 0) {
    const highestBid = lelang.penawaran[0];
    
    // Use transaction to ensure consistency
    await prisma.$transaction([
      prisma.lelang.update({
        where: { id: lelang.id },
        data: { status: 'SELESAI' }
      }),
      prisma.barang.update({
        where: { id: lelang.barang_id },
        data: { status: 'TERJUAL' }
      }),
      prisma.pemenangLelang.create({
        data: {
          lelang_id: lelang.id,
          barang_id: lelang.barang_id,
          peserta_id: highestBid.peserta_id,
          harga_menang: highestBid.nominal
        }
      })
    ]);
  } else {
    // No winner
    await prisma.$transaction([
      prisma.lelang.update({
        where: { id: lelang.id },
        data: { status: 'SELESAI' }
      }),
      prisma.barang.update({
        where: { id: lelang.barang_id },
        data: { status: 'DIVERIFIKASI' } // Revert back to ready for auction
      })
    ]);
  }
}
