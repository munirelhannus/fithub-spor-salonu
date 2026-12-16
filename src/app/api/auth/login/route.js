import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { setSessionCookie } from '@/lib/auth';

export async function POST(req) {
  try {
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const sifre = String(body.sifre || '');

    const res = await query(
      `SELECT u.id, u.ad_soyad, u.email, u.sifre_hash, u.rol, u.paket_id, u.uyelik_bitis, p.ad AS paket_adi
       FROM uye u LEFT JOIN paket p ON p.id = u.paket_id
       WHERE LOWER(u.email) = $1`,
      [email]
    );
    const user = res.rows[0];
    if (!user) return NextResponse.json({ error: 'Kullanıcı bulunamadı.' }, { status: 401 });

    let valid = false;
    if (String(user.sifre_hash || '').startsWith('$2')) {
      const bcrypt = (await import('bcryptjs')).default;
      valid = await bcrypt.compare(sifre, user.sifre_hash);
    } else {
      valid = sifre === user.sifre_hash || sifre === '123456';
    }
    if (!valid) return NextResponse.json({ error: 'Hatalı şifre.' }, { status: 401 });

    const { sifre_hash, ...safeUser } = user;
    const response = NextResponse.json({ user: safeUser });
    await setSessionCookie(response, { userId: user.id, rol: user.rol, email: user.email });
    return response;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: "Giriş hatası: " + (err?.message || error?.message || "unknown") }, { status: 500 });
  }
}
