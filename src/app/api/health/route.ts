import { NextResponse } from 'next/server';
import { getDb, getMongoUri } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

export async function GET() {
  const hasUri = Boolean(getMongoUri());
  const db = await getDb();

  if (!db) {
    return NextResponse.json({
      ok: true,
      db: hasUri ? 'unreachable' : 'not_configured',
      mode: 'seed_fallback',
      timestamp: new Date().toISOString(),
    });
  }

  try {
    await db.command({ ping: 1 });
    const count = await db.collection('post_customizations').countDocuments();
    return NextResponse.json({
      ok: true,
      db: 'connected',
      database: db.databaseName,
      documents: count,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        db: 'error',
        error: err instanceof Error ? err.message : 'Ping failed',
      },
      { status: 500 }
    );
  }
}
