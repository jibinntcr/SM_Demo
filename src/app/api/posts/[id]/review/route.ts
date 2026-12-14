import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

export interface ReviewComment {
  id: string;
  author: string;
  text: string;
  action: 'comment' | 'approved' | 'changes_requested';
  createdAt: string;
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: 'Missing post id' }, { status: 400 });
  }

  let body: {
    action?: 'comment' | 'approved' | 'changes_requested' | 'pending';
    author?: string;
    text?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const now = new Date().toISOString();
  const author = (body.author || '').trim() || 'Reviewer';
  const text = (body.text || '').trim();
  const action = body.action || 'comment';

  const setUpdate: Record<string, unknown> = {
    postId: id,
    updatedAt: now,
  };

  if (action === 'approved') {
    setUpdate.approvalStatus = 'approved';
    setUpdate.approvedBy = author;
    setUpdate.approvedAt = now;
  } else if (action === 'changes_requested') {
    setUpdate.approvalStatus = 'changes_requested';
    setUpdate.approvedBy = author;
    setUpdate.approvedAt = now;
  } else if (action === 'pending') {
    setUpdate.approvalStatus = 'pending';
  }

  const newComment: ReviewComment | null =
    text || action === 'approved' || action === 'changes_requested'
      ? {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          author,
          text:
            text ||
            (action === 'approved'
              ? 'Approved this post for publishing.'
              : 'Requested changes on this post.'),
          action: action === 'pending' ? 'comment' : action,
          createdAt: now,
        }
      : null;

  const db = await getDb();
  if (!db) {
    return NextResponse.json({
      ok: true,
      dbConnected: false,
      approvalStatus: setUpdate.approvalStatus,
      comment: newComment,
    });
  }

  try {
    const col = db.collection('post_customizations');
    const updateOp: Record<string, unknown> = { $set: setUpdate };
    if (newComment) {
      updateOp.$push = { comments: newComment };
    }
    await col.updateOne({ postId: id }, updateOp, { upsert: true });

    const doc = await col.findOne({ postId: id }, { projection: { _id: 0 } });
    return NextResponse.json({
      ok: true,
      dbConnected: true,
      approvalStatus: doc?.approvalStatus || 'pending',
      approvedBy: doc?.approvedBy || null,
      approvedAt: doc?.approvedAt || null,
      comments: doc?.comments || [],
    });
  } catch (err) {
    console.error(`[POST /api/posts/${id}/review]`, err);
    return NextResponse.json({ error: 'Failed to save review' }, { status: 500 });
  }
}
