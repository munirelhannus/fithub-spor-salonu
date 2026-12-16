import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { query } from '@/lib/db';
import { setSessionCookie } from '@/lib/auth';

export async function POST(req) {
  try {
    const { ad_soyad, email, sifre } = await req.json();
    const hash = await bcrypt.hash(String(sifre), 10);
    const res = await query("INSERT INTO uye (ad_soyad, email, sifre_hash, rol, paket_id, uyelik_bitis) VALUES ($1, $2, $3, 'uye', 1, CURRENT_DATE + INTERVAL '30 days') RETURNING id, ad_soyad, email, rol, paket_id, uyelik_bitis", [String(ad_soyad).trim(), String(email).trim().toLowerCase(), hash]);
    const user = res.rows[0];
    const response = NextResponse.json({ user }, { status: 201 });
    await setSessionCookie(response, { userId: user.id, rol: user.rol, email: user.email });
    return response;
  } catch (e) { return NextResponse.json({ error: 'Kayit olusturulamadi.' }, { status: 400 }); }
}