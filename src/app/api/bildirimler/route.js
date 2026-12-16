import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getSession();
    if (!user) return NextResponse.json({ bildirimler: [] });

    let uyeId = Number(user.id ?? user.uye_id);
    if (!Number.isFinite(uyeId) || uyeId <= 0) {
      const uLookup = await query('SELECT id FROM uye WHERE email = $1 LIMIT 1', [user.email]);
      if (uLookup.rows.length > 0) uyeId = Number(uLookup.rows[0].id);
    }

    if (Number.isFinite(uyeId) && uyeId > 0) {
      const uRes = await query(
        `SELECT uyelik_bitis FROM uye WHERE id = $1 AND uyelik_bitis IS NOT NULL AND uyelik_bitis <= (CURRENT_DATE + INTERVAL '35 days')`,
        [uyeId]
      ).catch(() => ({ rows: [] }));

      if (uRes.rows.length > 0) {
        const bitisStr = new Date(uRes.rows[0].uyelik_bitis).toLocaleDateString('tr-TR');
        const msg = `Hatırlatma: Üyelik süreniz (${bitisStr}) tarihinde dolacaktır. Paketinizi yenileyebilirsiniz.`;
        const exists = await query(
          `SELECT id FROM bildirim WHERE uye_id = $1 AND mesaj LIKE 'Hatırlatma:%' LIMIT 1`,
          [uyeId]
        ).catch(() => ({ rows: [] }));

        if (exists.rows.length === 0) {
          await query(`INSERT INTO bildirim (uye_id, mesaj) VALUES ($1, $2)`, [uyeId, msg]).catch(() => {});
        }
      }

      const bRes = await query(
        `SELECT id, mesaj FROM bildirim WHERE uye_id = $1 ORDER BY id DESC LIMIT 15`,
        [uyeId]
      );
      return NextResponse.json({ bildirimler: bRes.rows || [] });
    }

    return NextResponse.json({ bildirimler: [] });
  } catch (err) {
    console.error('BILDIRIM_ERR:', err);
    return NextResponse.json({ bildirimler: [] });
  }
}
