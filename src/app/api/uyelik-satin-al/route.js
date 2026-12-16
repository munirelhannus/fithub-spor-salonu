import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function POST(req) {
  try {
    const session = await getSession();
    if (!session?.userId) {
      return NextResponse.json({ error: 'Paket satın almak için giriş yapmalısınız.' }, { status: 401 });
    }
    const body = await req.json();
    const paketId = Number(body.paket_id);

    const pakRes = await query('SELECT * FROM paket WHERE id = $1', [paketId]);
    const paket = pakRes.rows[0];
    if (!paket) {
      return NextResponse.json({ error: 'Paket bulunamadı.' }, { status: 404 });
    }

    await query(
      `UPDATE uye
       SET paket_id = $1,
           uyelik_bitis = CURRENT_DATE + ($2 || ' days')::interval
       WHERE id = $3`,
      [paketId, String(paket.sure_gun || 30), Number(session.userId)]
    );

    const mesaj = `${paket.ad} (${paket.sure_gun} gün) üyeliğiniz aktif edildi!`;
    await query('INSERT INTO bildirim (uye_id, mesaj) VALUES ($1, $2)', [Number(session.userId), mesaj]);

    return NextResponse.json({ bildirim: mesaj });
  } catch (err) {
    return NextResponse.json({ error: 'Satın alma hatası: ' + err.message }, { status: 500 });
  }
}
