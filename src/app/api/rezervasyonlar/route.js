import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json([], { status: 200 });
    }

    const sql =
      'SELECT r.*, d.baslik, d.kategori, d.gun, d.baslangic_saati, d.bitis_saati, u.ad_soyad AS egitmen_adi FROM rezervasyon r JOIN ders d ON r.ders_id = d.id JOIN egitmen e ON d.egitmen_id = e.id JOIN uye u ON e.kullanici_id = u.id WHERE r.uye_id = $1 ORDER BY r.ders_tarihi DESC, r.id DESC';
    const res = await query(sql, [session.userId]);

    return NextResponse.json(res.rows, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Rezervasyonlar alinamadi.' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Rezervasyon icin giris yapmalisiniz.' }, { status: 401 });
    }

    const { ders_id, ders_tarihi } = await request.json();
    const dersId = Number(ders_id);

    const uyeRes = await query('SELECT uyelik_bitis FROM uye WHERE id = $1', [session.userId]);
    if (!uyeRes.rows[0]?.uyelik_bitis || new Date(uyeRes.rows[0].uyelik_bitis) < new Date(ders_tarihi)) {
      return NextResponse.json({ error: 'Aktif uyeliginiz yok veya bu tarihte sona ermis.' }, { status: 403 });
    }

    const dersRes = await query('SELECT kontenjan FROM ders WHERE id = $1', [dersId]);
    if (dersRes.rows.length === 0) {
      return NextResponse.json({ error: 'Ders bulunamadi.' }, { status: 404 });
    }

    const doluRes = await query(
      "SELECT COUNT(*)::int AS sayi FROM rezervasyon WHERE ders_id = $1 AND ders_tarihi = $2 AND durum = 'aktif'",
      [dersId, ders_tarihi]
    );

    if (doluRes.rows[0].sayi >= dersRes.rows[0].kontenjan) {
      return NextResponse.json({ error: 'Ders kontenjani dolmustur!' }, { status: 409 });
    }

    const insertRes = await query(
      "INSERT INTO rezervasyon (uye_id, ders_id, ders_tarihi, durum) VALUES ($1, $2, $3, 'aktif') RETURNING *",
      [session.userId, dersId, ders_tarihi]
    );

    return NextResponse.json(insertRes.rows[0], { status: 201 });
  } catch (err) {
    if (err.code === '23505') {
      return NextResponse.json({ error: 'Bu derse zaten kaydiniz mevcut.' }, { status: 409 });
    }
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}