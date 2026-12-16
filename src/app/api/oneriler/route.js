import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.userId) {
      return NextResponse.json({ oneriler: [], favori_kategoriler: [] });
    }

    const uyeId = Number(session.userId);

    // 1. تحليل جميع الفئات المفضلة من الحجوزات الفعّالة فقط (SQL JOIN + GROUP BY)
    const favRes = await query(
      `SELECT d.kategori, COUNT(*)::int AS katilim_sayisi
       FROM rezervasyon r
       JOIN ders d ON d.id = r.ders_id
       WHERE r.uye_id = $1 AND r.durum = 'aktif'
       GROUP BY d.kategori
       ORDER BY katilim_sayisi DESC`,
      [uyeId]
    );

    const favoriKategoriler = favRes.rows;
    if (favoriKategoriler.length === 0) {
      return NextResponse.json({
        favori_kategoriler: [],
        oneriler: []
      });
    }

    const kategoriList = favoriKategoriler.map((f) => f.kategori.toLowerCase());

    // 2. اقتراح الدروس من جميع الفئات التي يفضلها العضو حالياً
    const onerilerRes = await query(
      `SELECT d.id, d.baslik, d.kategori, d.gun,
              d.baslangic_saati::text AS baslangic_saati,
              d.bitis_saati::text AS bitis_saati,
              d.kontenjan,
              COALESCE(u.ad_soyad, 'Eğitmen #' || d.egitmen_id) AS egitmen_adi,
              COUNT(r2.id) FILTER (WHERE r2.durum = 'aktif')::int AS aktif_rezervasyon
       FROM ders d
       LEFT JOIN egitmen e ON e.id = d.egitmen_id
       LEFT JOIN uye u ON u.id = e.kullanici_id
       LEFT JOIN rezervasyon r2 ON r2.ders_id = d.id
       WHERE LOWER(d.kategori) = ANY($1)
       GROUP BY d.id, u.ad_soyad
       ORDER BY d.id ASC`,
      [kategoriList]
    );

    return NextResponse.json({
      favori_kategoriler: favoriKategoriler,
      oneriler: onerilerRes.rows
    });
  } catch (err) {
    console.error('Oneriler error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
