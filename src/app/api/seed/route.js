import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { query } from '@/lib/db';

export async function POST() {
  try {
    const hash = await bcrypt.hash('123456', 10);

    // 1. الباقات
    const pktCount = await query(`SELECT COUNT(*)::int AS c FROM paket`);
    if (pktCount.rows[0].c === 0) {
      await query(`
        INSERT INTO paket (ad, sure_gun, fiyat, aciklama) VALUES
        ('Aylık Paket', 30, 899, 'Tüm grup dersleri ve sınırsız salon kullanımı'),
        ('3 Aylık Paket', 90, 2399, 'En popüler! Ücretsiz vücut analizi ve tam erişim'),
        ('Yıllık Paket', 365, 7999, 'VIP üye avantajları ve sınırsız ders rezervasyonu')
      `);
    }
    const firstPkt = await query(`SELECT id FROM paket ORDER BY id ASC LIMIT 1`);
    const pktId = firstPkt.rows[0]?.id || 1;

    // 2. الحسابات الثلاثة: Üye, Eğitmen, Admin
    await query(
      `INSERT INTO uye (ad_soyad, email, sifre_hash, rol, paket_id, uyelik_bitis)
       VALUES ($1, $2, $3, 'uye', $4, CURRENT_DATE + INTERVAL '30 days')
       ON CONFLICT (email) DO UPDATE SET sifre_hash = EXCLUDED.sifre_hash, rol = 'uye'`,
      ['Ahmet Yılmaz', 'ahmet@spor.com', hash, pktId]
    );

    const egUye = await query(
      `INSERT INTO uye (ad_soyad, email, sifre_hash, rol, paket_id, uyelik_bitis)
       VALUES ($1, $2, $3, 'egitmen', $4, CURRENT_DATE + INTERVAL '365 days')
       ON CONFLICT (email) DO UPDATE SET sifre_hash = EXCLUDED.sifre_hash, rol = 'egitmen'
       RETURNING id`,
      ['Burak Kaya (Eğitmen)', 'burak@spor.com', hash, pktId]
    );

    await query(
      `INSERT INTO uye (ad_soyad, email, sifre_hash, rol, paket_id, uyelik_bitis)
       VALUES ($1, $2, $3, 'admin', $4, CURRENT_DATE + INTERVAL '365 days')
       ON CONFLICT (email) DO UPDATE SET sifre_hash = EXCLUDED.sifre_hash, rol = 'admin'`,
      ['Sistem Yöneticisi', 'admin@spor.com', hash, pktId]
    );

    // 3. سجل المدرب في جدول egitmen
    const egUyeId = egUye.rows[0].id;
    let egRow = await query(`SELECT id FROM egitmen WHERE kullanici_id = $1`, [egUyeId]);
    if (egRow.rows.length === 0) {
      egRow = await query(
        `INSERT INTO egitmen (kullanici_id, uzmanlik) VALUES ($1, 'Kardiyo & HIIT') RETURNING id`,
        [egUyeId]
      );
    }
    const egitmenId = egRow.rows[0].id;

    // 4. الدروس الأسبوعية
    const dersCount = await query(`SELECT COUNT(*)::int AS c FROM ders`);
    if (dersCount.rows[0].c === 0) {
      await query(
        `INSERT INTO ders (egitmen_id, baslik, kategori, baslangic_zamani, bitis_zamani, kontenjan) VALUES
         ($1, 'Sabah Kardiyo', 'Kardiyo', '2026-12-17 09:00:00', '2026-12-17 10:00:00', 20),
         ($1, 'CrossFit WOD', 'Güç', '2026-12-17 14:00:00', '2026-12-17 15:00:00', 15),
         ($1, 'Sabah Yogası', 'Yoga', '2026-12-18 10:00:00', '2026-12-18 11:00:00', 15),
         ($1, 'Core Pilates', 'Pilates', '2026-12-18 18:00:00', '2026-12-18 19:00:00', 12)`,
        [egitmenId]
      );
    }

    return NextResponse.json({ ok: true, message: 'Tüm demo hesaplar ve veriler hazır!' });
  } catch (err) {
    console.error('SEED_ERR:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
