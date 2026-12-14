import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

const ALLOWED_FIELDS = new Set([
  'photoId',
  'focalX',
  'focalY',
  'theme',
  'fitMode',
  'collageLayout',
  'collagePhotoIds',
  'headline',
  'subtitle',
  'showSubtitle',
  'eventTag',
  'website',
  'status',
  'captionOverrides',
]);

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: 'Missing post id' }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const update: Record<string, unknown> = {
    updatedAt: new Date().toISOString(),
  };

  for (const [k, v] of Object.entries(body)) {
    if (ALLOWED_FIELDS.has(k)) {
      update[k] = v;
    }
  }

  const db = await getDb();
  if (!db) {
    return NextResponse.json({
      ok: true,
      dbConnected: false,
      postId: id,
      updated: update,
    });
  }

  try {
    const col = db.collection('post_customizations');
    await col.updateOne(
      { postId: id },
      { $set: { postId: id, ...update } },
      { upsert: true }
    );

    return NextResponse.json({
      ok: true,
      dbConnected: true,
      postId: id,
      updatedAt: update.updatedAt,
    });
  } catch (err) {
    console.error(`[PATCH /api/posts/${id}]`, err);
    return NextResponse.json(
      { error: 'Failed to update MongoDB document' },
      { status: 500 }
    );
  }
}
