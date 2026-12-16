import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    await query(`ALTER TABLE uye ADD COLUMN IF NOT EXISTS telefon VARCHAR(30)`).catch(() => {});
    await query(`ALTER TABLE uye ADD COLUMN IF NOT EXISTS dogum_tarihi VARCHAR(20)`).catch(() => {});
    await query(`ALTER TABLE uye ADD COLUMN IF NOT EXISTS avatar_url TEXT`).catch(() => {});

    const session = await getSession();
    const uyeId = Number(session?.userId ?? session?.id);
    if (!session || Number.isNaN(uyeId)) {
      return NextResponse.json({ user: null });
    }

    const res = await query(
      `SELECT u.id, u.ad_soyad, u.email, u.rol, u.paket_id, u.uyelik_bitis, u.telefon, u.dogum_tarihi, u.avatar_url,
              COALESCE(p.ad, 'Aylık Paket') AS paket_adi
       FROM uye u
       LEFT JOIN paket p ON u.paket_id = p.id
       WHERE u.id = $1`,
      [uyeId]
    );

    return NextResponse.json({ user: res.rows[0] || null });
  } catch (err) {
    return NextResponse.json({ user: null });
  }
}
