import { NextResponse } from 'next/server';
import { getMedia } from '../../../lib/ig';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const media = await getMedia();
    return NextResponse.json({ media });
  } catch (e) {
    return NextResponse.json({ media: [], error: e.message }, { status: 200 });
  }
}
