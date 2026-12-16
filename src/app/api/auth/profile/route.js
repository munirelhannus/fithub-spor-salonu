import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function PATCH(req) {
  try {
    await query(`ALTER TABLE uye ADD COLUMN IF NOT EXISTS telefon VARCHAR(30)`).catch(() => {});
    await query(`ALTER TABLE uye ADD COLUMN IF NOT EXISTS dogum_tarihi VARCHAR(20)`).catch(() => {});
    await query(`ALTER TABLE uye ADD COLUMN IF NOT EXISTS avatar_url TEXT`).catch(() => {});

    const session = await getSession();
    const uyeId = Number(session?.userId ?? session?.id);
    if (!session || Number.isNaN(uyeId)) {
      return NextResponse.json({ error: 'Yetkisiz işlem' }, { status: 401 });
    }

    const { ad_soyad, email, telefon, dogum_tarihi, avatar_url, yeni_sifre } = await req.json();

    if (yeni_sifre && yeni_sifre.trim().length >= 4) {
      const hash = await bcrypt.hash(yeni_sifre.trim(), 10);
      await query(
        `UPDATE uye SET ad_soyad = $1, email = $2, telefon = $3, dogum_tarihi = $4, avatar_url = COALESCE($5, avatar_url), sifre_hash = $6 WHERE id = $7`,
        [ad_soyad, email, telefon || '', dogum_tarihi || '', avatar_url || null, hash, uyeId]
      );
    } else {
      await query(
        `UPDATE uye SET ad_soyad = $1, email = $2, telefon = $3, dogum_tarihi = $4, avatar_url = COALESCE($5, avatar_url) WHERE id = $6`,
        [ad_soyad, email, telefon || '', dogum_tarihi || '', avatar_url || null, uyeId]
      );
    }

    return NextResponse.json({ ok: true, message: 'Profil bilgileriniz başarıyla güncellendi.' });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
