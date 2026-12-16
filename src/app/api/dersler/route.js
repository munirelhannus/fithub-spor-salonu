import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const res = await query(`
      SELECT d.*,
             COALESCE(u.ad_soyad, 'Ayşe Demir') AS egitmen_adi,
             (SELECT COUNT(*)::int FROM rezervasyon r WHERE r.ders_id = d.id AND r.durum = 'aktif') AS dolu_sayisi
      FROM ders d
      LEFT JOIN egitmen e ON d.egitmen_id = e.id
      LEFT JOIN uye u ON e.kullanici_id = u.id
      ORDER BY d.id ASC
    `);

    const egRes = await query(`
      SELECT e.id, COALESCE(u.ad_soyad, 'Eğitmen #' || e.id) AS ad_soyad, e.uzmanlik
      FROM egitmen e
      LEFT JOIN uye u ON e.kullanici_id = u.id
      ORDER BY e.id ASC
    `);

    return NextResponse.json({
      dersler: res.rows || [],
      egitmenler: egRes.rows || []
    });
  } catch (err) {
    console.error('DERS_GET_ERR:', err);
    return NextResponse.json({ error: err.message, dersler: [], egitmenler: [] }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const user = await getSession();
    if (!user || (user.rol !== 'admin' && user.rol !== 'egitmen')) {
      return NextResponse.json({ error: 'Bu işlem için yetkiniz yok.' }, { status: 403 });
    }

    const body = await req.json();
    const baslik = String(body.baslik || '').trim();
    const kategori = String(body.kategori || 'Yoga').trim();
    const kontenjan = Number(body.kontenjan || 15);
    const baslangic = String(body.baslangic_zamani || '2026-12-17T18:00');
    const bitis = String(body.bitis_zamani || '2026-12-17T19:00');

    if (!baslik) {
      return NextResponse.json({ error: 'Ders başlığı zorunludur.' }, { status: 400 });
    }

    const dObj = new Date(baslangic);
    const gunler = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
    const gun = body.gun || (Number.isNaN(dObj.getTime()) ? 'Çarşamba' : gunler[dObj.getDay()]);
    const baslangicSaati = String(body.baslangic_saati || (baslangic.includes('T') ? baslangic.split('T')[1].slice(0, 5) : '18:00'));
    const bitisSaati = String(body.bitis_saati || (bitis.includes('T') ? bitis.split('T')[1].slice(0, 5) : '19:00'));

    let egitmenId = Number(body.egitmen_id);
    if (!Number.isFinite(egitmenId) || egitmenId <= 0) {
      const egitmenRes = await query('SELECT id FROM egitmen LIMIT 1');
      egitmenId = egitmenRes.rows[0]?.id || null;
    }

    if (!egitmenId) {
      const insEg = await query(
        `INSERT INTO egitmen (kullanici_id, uzmanlik) VALUES ($1, $2) RETURNING id`,
        [Number(user.id || 1), kategori]
      );
      egitmenId = insEg.rows[0].id;
    }

    // فحص تضارب المواعيد لنفس المدرب المختار في نفس اليوم والساعة
    const conflict = await query(
      `SELECT id, baslik, baslangic_saati, bitis_saati FROM ders
       WHERE egitmen_id = $1 AND gun = $2
         AND baslangic_saati < $4 AND bitis_saati > $3`,
      [egitmenId, gun, baslangicSaati, bitisSaati]
    );
    if (conflict.rows.length > 0) {
      const c = conflict.rows[0];
      return NextResponse.json(
        { error: `Çakışma Engellendi! Seçilen eğitmenin ${gun} günü ${c.baslangic_saati}-${c.bitis_saati} saatleri arasında "${c.baslik}" dersi mevcut.` },
        { status: 409 }
      );
    }

    const created = await query(
      `INSERT INTO ders (egitmen_id, baslik, kategori, gun, baslangic_saati, bitis_saati, kontenjan)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [egitmenId, baslik, kategori, gun, baslangicSaati, bitisSaati, kontenjan]
    );

    return NextResponse.json({ ok: true, ders: created.rows[0] }, { status: 201 });
  } catch (err) {
    console.error('DERS_POST_ERR:', err);
    return NextResponse.json({ error: 'Ders ekleme hatası: ' + err.message }, { status: 500 });
  }
}


export async function DELETE(req) {
  try {
    const user = await getSession();
    if (!user || (user.rol !== 'admin' && user.rol !== 'egitmen')) {
      return NextResponse.json({ error: 'Bu işlem için yetkiniz yok.' }, { status: 403 });
    }
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get('id'));
    if (!Number.isFinite(id) || id <= 0) {
      return NextResponse.json({ error: 'Geçersiz ders ID.' }, { status: 400 });
    }
    await query('DELETE FROM rezervasyon WHERE ders_id = $1', [id]).catch(() => {});
    await query('DELETE FROM ders WHERE id = $1', [id]);
    return NextResponse.json({ ok: true, message: 'Ders başarıyla silindi.' });
  } catch (err) {
    console.error('DERS_DELETE_ERR:', err);
    return NextResponse.json({ error: 'Ders silinemedi: ' + err.message }, { status: 500 });
  }
}
