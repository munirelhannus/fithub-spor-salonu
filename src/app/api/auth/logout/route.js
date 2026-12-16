import { NextResponse } from 'next/server';
import { clearSessionCookie } from '@/lib/auth';

export async function POST() {
  const res = NextResponse.json({ message: 'Çıkış yapıldı.' });
  await clearSessionCookie(res);
  res.cookies.delete('fithub_session');
  return res;
}
