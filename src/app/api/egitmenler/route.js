import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const res = await query('SELECT id, ad_soyad, uzmanlik FROM egitmen ORDER BY id ASC');
    return NextResponse.json({ egitmenler: res.rows });
  } catch (err) {
    return NextResponse.json({ egitmenler: [] });
  }
}

export async function POST() {
  try {
    await query(`
      INSERT INTO egitmen (ad_soyad, uzmanlik)
      SELECT 'Can Demir', 'CrossFit & HIIT'
      WHERE NOT EXISTS (SELECT 1 FROM egitmen WHERE ad_soyad = 'Can Demir');

      INSERT INTO egitmen (ad_soyad, uzmanlik)
      SELECT 'Selin Kaya', 'Yoga & Pilates'
      WHERE NOT EXISTS (SELECT 1 FROM egitmen WHERE ad_soyad = 'Selin Kaya');

      INSERT INTO egitmen (ad_soyad, uzmanlik)
      SELECT 'Emre Yıldız', 'Spinning & Kardiyo'
      WHERE NOT EXISTS (SELECT 1 FROM egitmen WHERE ad_soyad = 'Emre Yıldız');
    `);
    const res = await query('SELECT id, ad_soyad, uzmanlik FROM egitmen ORDER BY id ASC');
    return NextResponse.json({ egitmenler: res.rows });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
