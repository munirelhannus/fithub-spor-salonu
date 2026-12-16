import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function DELETE(request, { params }) {
  try {
    const session = await getSession();
    if (!session || session.rol !== 'admin') {
      return NextResponse.json({ error: 'Yetkisiz işlem.' }, { status: 403 });
    }
    const { id } = await params;
    await query('DELETE FROM paket WHERE id = $1', [Number(id)]);
    return NextResponse.json({ message: 'Paket silindi.' }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
