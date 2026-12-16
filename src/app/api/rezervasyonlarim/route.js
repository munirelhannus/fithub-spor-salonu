import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getSession();
    const uyeId = Number(user?.userId ?? user?.id);
    if (!user || Number.isNaN(uyeId)) {
      return NextResponse.json({ error: 'Yetkisiz', rezervasyonlar: [] }, { status: 401 });
    }

    const res = await query(
      `SELECT r.id, r.ders_id, r.ders_tarihi, r.durum,
              d.baslik, d.kategori,
              COALESCE(u.ad_soyad, 'Eğitmen') AS egitmen_adi
       FROM rezervasyon r
       JOIN ders d ON r.ders_id = d.id
       LEFT JOIN egitmen e ON d.egitmen_id = e.id
       LEFT JOIN uye u ON e.kullanici_id = u.id
       WHERE r.uye_id = $1
       ORDER BY r.id DESC`,
      [uyeId]
    );

    return NextResponse.json({ rezervasyonlar: res.rows || [] });
  } catch (err) {
    console.error('REZ_GET_ERR:', err);
    return NextResponse.json({ error: err.message, rezervasyonlar: [] }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    const user = await getSession();
    const uyeId = Number(user?.userId ?? user?.id);
    if (!user || Number.isNaN(uyeId)) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 });

    const body = await req.json();
    const id = Number(body.id);

    await query(
      `UPDATE rezervasyon SET durum = 'iptal' WHERE id = $1 AND uye_id = $2`,
      [id, uyeId]
    );

    return NextResponse.json({ ok: true, message: 'Rezervasyon iptal edildi.' });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const user = await getSession();
    const uyeId = Number(user?.userId ?? user?.id);
    if (!user || Number.isNaN(uyeId)) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get('id'));

    await query(
      `UPDATE rezervasyon SET durum = 'iptal' WHERE id = $1 AND uye_id = $2`,
      [id, uyeId]
    );

    return NextResponse.json({ ok: true, message: 'Rezervasyon iptal edildi.' });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
