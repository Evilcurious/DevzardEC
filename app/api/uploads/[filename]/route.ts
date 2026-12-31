import { NextResponse } from 'next/server';
import path from 'path';
import { readUploadFromStorage } from '@/lib/db';

export async function GET(_req: Request, { params }: { params: { filename: string } }) {
  const safeName = path.basename(params.filename || '');
  if (!safeName || safeName !== params.filename || safeName.includes('..')) {
    return NextResponse.json({ error: 'Invalid filename' }, { status: 400 });
  }

  const result = await readUploadFromStorage(safeName);
  if (!result) {
    return NextResponse.json({ error: 'Image not found' }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(result.buffer), {
    status: 200,
    headers: {
      'Content-Type': result.contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
