import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function PATCH(req, context) {
  try {
    const session = await getSession();
    if (!session?.userId) {
      return NextResponse.json({ error: 'Oturum açmalısınız.' }, { status: 401 });
    }
    const params = await context.params;
    const rezId = Number(params.id);

    const res = await query(
      `UPDATE rezervasyon SET durum = 'iptal'
       WHERE id = $1 AND uye_id = $2 RETURNING *`,
      [rezId, Number(session.userId)]
    );
    if (res.rows.length === 0) {
      return NextResponse.json({ error: 'Rezervasyon bulunamadı.' }, { status: 404 });
    }
    return NextResponse.json({ message: 'Rezervasyon iptal edildi ve kontenjan açıldı.' });
  } catch (err) {
    return NextResponse.json({ error: 'İptal hatası: ' + err.message }, { status: 500 });
  }
}
