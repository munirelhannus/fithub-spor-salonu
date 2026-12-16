import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function POST(req) {
  const client = await pool.connect();
  try {
    const user = await getSession();
    if (!user) return NextResponse.json({ error: 'Lütfen önce giriş yapın.' }, { status: 401 });

    let uyeId = Number(user.id ?? user.uye_id);
    if (!Number.isFinite(uyeId) || uyeId <= 0) {
      const uRes = await client.query('SELECT id FROM uye WHERE email = $1 LIMIT 1', [user.email]);
      if (uRes.rows.length > 0) uyeId = Number(uRes.rows[0].id);
    }

    if (!Number.isFinite(uyeId) || uyeId <= 0) {
      return NextResponse.json({ error: 'Üye kimliği doğrulanamadı. Lütfen tekrar giriş yapın.' }, { status: 401 });
    }

    const body = await req.json();
    const dersId = Number(body.ders_id);
    if (!Number.isFinite(dersId) || dersId <= 0) {
      return NextResponse.json({ error: 'Geçersiz ders seçimi.' }, { status: 400 });
    }

    const dersTarihi = String(body.ders_tarihi || new Date().toISOString().slice(0, 10)).slice(0, 10);

    await client.query('BEGIN');

    const dersRes = await client.query(
      'SELECT id, kontenjan, baslik FROM ders WHERE id = $1 FOR UPDATE',
      [dersId]
    );
    if (dersRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'Ders bulunamadı.' }, { status: 404 });
    }
    const ders = dersRes.rows[0];

    const existingRes = await client.query(
      `SELECT id, durum FROM rezervasyon
       WHERE uye_id = $1 AND ders_id = $2 AND ders_tarihi::text LIKE $3`,
      [uyeId, dersId, `${dersTarihi}%`]
    );

    if (existingRes.rows.length > 0 && existingRes.rows[0].durum === 'aktif') {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'Bu derse zaten aktif rezervasyonunuz bulunmaktadır.' }, { status: 400 });
    }

    const countRes = await client.query(
      `SELECT COUNT(*)::int AS dolu FROM rezervasyon WHERE ders_id = $1 AND durum = 'aktif'`,
      [dersId]
    );
    if (countRes.rows[0].dolu >= Number(ders.kontenjan)) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'Bu dersin kontenjanı dolmuştur.' }, { status: 409 });
    }

    let finalRez;
    if (existingRes.rows.length > 0) {
      const updRes = await client.query(
        `UPDATE rezervasyon SET durum = 'aktif' WHERE id = $1 RETURNING *`,
        [existingRes.rows[0].id]
      );
      finalRez = updRes.rows[0];
    } else {
      const insertRes = await client.query(
        `INSERT INTO rezervasyon (uye_id, ders_id, ders_tarihi, durum)
         VALUES ($1, $2, $3::date, 'aktif') RETURNING *`,
        [uyeId, dersId, dersTarihi]
      );
      finalRez = insertRes.rows[0];
    }

    await client.query('COMMIT');

    try {
      await pool.query(
        `INSERT INTO bildirim (uye_id, mesaj) VALUES ($1, $2)`,
        [uyeId, `${ders.baslik} dersi için rezervasyonunuz onaylandı.`]
      );
    } catch {}

    return NextResponse.json({ ok: true, rezervasyon: finalRez }, { status: 201 });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('REZ_POST_ERR:', err);
    return NextResponse.json({ error: 'Hata: ' + err.message }, { status: 500 });
  } finally {
    client.release();
  }
}
