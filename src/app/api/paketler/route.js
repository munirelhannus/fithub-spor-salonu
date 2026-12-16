import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const res = await query(`SELECT * FROM paket ORDER BY fiyat ASC`);
    return NextResponse.json({ paketler: res.rows || [] });
  } catch (err) {
    return NextResponse.json({ paketler: [] });
  }
}

export async function POST(req) {
  try {
    const user = await getSession();
    if (!user || user.rol !== 'admin') {
      return NextResponse.json({ error: 'Sadece admin paket ekleyebilir.' }, { status: 403 });
    }
    const { ad, sure_gun, fiyat, aciklama } = await req.json();
    const ins = await query(
      `INSERT INTO paket (ad, sure_gun, fiyat, aciklama) VALUES ($1, $2, $3, $4) RETURNING *`,
      [ad, Number(sure_gun || 30), Number(fiyat || 999), aciklama || '']
    );
    return NextResponse.json({ ok: true, paket: ins.rows[0] }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    const user = await getSession();
    const uyeId = Number(user?.userId ?? user?.id);
    if (!user || Number.isNaN(uyeId)) {
      return NextResponse.json({ error: 'Lütfen önce giriş yapın.' }, { status: 401 });
    }

    const body = await req.json();
    const paketId = Number(body.paket_id);

    const pktRes = await query(`SELECT * FROM paket WHERE id = $1`, [paketId]);
    const paket = pktRes.rows[0] || { id: paketId, ad: 'Üyelik Paketi', sure_gun: 30 };
    const sureGun = Number(paket.sure_gun || 30);

    await query(
      `UPDATE uye
       SET paket_id = $1,
           uyelik_bitis = CURRENT_DATE + ($2 || ' days')::interval
       WHERE id = $3`,
      [paket.id, sureGun, uyeId]
    );

    await query(
      `INSERT INTO bildirim (uye_id, mesaj) VALUES ($1, $2)`,
      [uyeId, `${paket.ad} üyeliğiniz başarıyla aktif edildi!`]
    ).catch(() => {});

    return NextResponse.json({ ok: true, message: `${paket.ad} aktif edildi!` });
  } catch (err) {
    console.error('PAKET_BUY_ERR:', err);
    return NextResponse.json({ error: 'Paket satın alınamadı: ' + err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const user = await getSession();
    if (!user || user.rol !== 'admin') {
      return NextResponse.json({ error: 'Yetkisiz' }, { status: 403 });
    }
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get('id'));
    await query(`DELETE FROM paket WHERE id = $1`, [id]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
