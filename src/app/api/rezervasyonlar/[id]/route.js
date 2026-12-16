import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function PATCH(request, context) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Oturum gerekli.' }, { status: 401 });
    }

    const params = await context.params;
    const rezId = Number(params.id);

    const rezRes = await query(
      'SELECT r.*, d.baslangic_saati, d.baslik FROM rezervasyon r JOIN ders d ON r.ders_id = d.id WHERE r.id = $1 AND r.uye_id = $2',
      [rezId, session.userId]
    );

    if (rezRes.rows.length === 0) {
      return NextResponse.json({ error: 'Rezervasyon bulunamadi.' }, { status: 404 });
    }

    const rez = rezRes.rows[0];
    const tarihStr = new Date(rez.ders_tarihi).toISOString().split('T')[0];
    const saatStr = String(rez.baslangic_saati).slice(0, 5);
    const dersZamani = new Date(tarihStr + 'T' + saatStr + ':00');

    if (dersZamani <= new Date()) {
      return NextResponse.json({ error: 'Ders saati gectigi icin iptal edilemez.' }, { status: 400 });
    }

    await query("UPDATE rezervasyon SET durum = 'iptal' WHERE id = $1", [rezId]);

    await query(
      'INSERT INTO bildirim (uye_id, mesaj) VALUES ($1, $2)',
      [session.userId, rez.baslik + ' dersi icin rezervasyonunuz iptal edildi.']
    );

    return NextResponse.json({ message: 'Rezervasyon iptal edildi.' }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Iptal islemi basarisiz.' }, { status: 500 });
  }
}