import { NextResponse } from 'next/server';
import { seedPrototypeData } from '@/lib/admin-db';

export const runtime = 'nodejs';

export async function POST() {
  try {
    seedPrototypeData(true);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Failed to reset demo task state', error);
    return NextResponse.json({ error: 'Could not reset demo task state.' }, { status: 500 });
  }
}
