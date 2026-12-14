import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { ALL_POSTS, PHOTO_LIBRARY } from '@/data/campaignData';

export const dynamic = 'force-dynamic';

export interface StoredPostCustomization {
  postId: string;
  photoId: string;
  focalX: number;
  focalY: number;
  theme: string;
  fitMode: string;
  collageLayout?: 'single' | 'collage-2' | 'collage-3' | 'collage-4';
  collagePhotoIds?: string[];
  headline: string;
  subtitle: string;
  showSubtitle: boolean;
  eventTag: string;
  website: string;
  status: 'ready' | 'scheduled' | 'posted';
  captionOverrides: Record<string, string>;
  updatedAt: string;
}

function buildDefaultDocs(): StoredPostCustomization[] {
  const now = new Date().toISOString();
  return ALL_POSTS.map((post) => {
    const ph = PHOTO_LIBRARY.find((p) => p.id === post.photoId) || PHOTO_LIBRARY[0];
    return {
      postId: post.id,
      photoId: ph.id,
      focalX: ph.defaultFocalX,
      focalY: ph.defaultFocalY,
      theme: post.defaultTheme,
      fitMode: 'smart',
      collageLayout: post.defaultCollageLayout || 'single',
      collagePhotoIds: post.defaultCollagePhotoIds || [ph.id],
      headline: post.poster.headline,
      subtitle: post.poster.subtitle,
      showSubtitle: true,
      eventTag: post.poster.eventTag,
      website: post.poster.website,
      status: 'ready',
      captionOverrides: {},
      updatedAt: now,
    };
  });
}

export async function GET() {
  const defaults = buildDefaultDocs();
  const db = await getDb();

  if (!db) {
    return NextResponse.json({
      source: 'seed',
      dbConnected: false,
      items: defaults,
    });
  }

  try {
    const col = db.collection<StoredPostCustomization>('post_customizations');
    await col.createIndex({ postId: 1 }, { unique: true });

    const existing = await col.find({}, { projection: { _id: 0 } }).toArray();
    if (existing.length === 0) {
      await col.insertMany(defaults);
      return NextResponse.json({
        source: 'mongodb',
        dbConnected: true,
        seeded: true,
        items: defaults,
      });
    }

    // Merge with defaults in case new posts were added
    const byId = new Map<string, StoredPostCustomization>(
      existing.map((d) => [d.postId, d as StoredPostCustomization])
    );
    const missing = defaults.filter((d) => !byId.has(d.postId));
    if (missing.length > 0) {
      await col.insertMany(missing);
      for (const m of missing) byId.set(m.postId, m);
    }

    const ordered = defaults.map((d) => byId.get(d.postId) || d);
    return NextResponse.json({
      source: 'mongodb',
      dbConnected: true,
      items: ordered,
    });
  } catch (err) {
    console.error('[GET /api/posts]', err);
    return NextResponse.json({
      source: 'seed',
      dbConnected: false,
      items: defaults,
    });
  }
}

export async function POST() {
  // Reset all posts to defaults in MongoDB
  const defaults = buildDefaultDocs();
  const db = await getDb();
  if (!db) {
    return NextResponse.json({ ok: true, source: 'seed', items: defaults });
  }

  const col = db.collection<StoredPostCustomization>('post_customizations');
  await col.deleteMany({});
  await col.insertMany(defaults);
  return NextResponse.json({ ok: true, source: 'mongodb', items: defaults });
}
