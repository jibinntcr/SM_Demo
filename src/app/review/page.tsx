import type { Metadata } from 'next';
import { getDb } from '@/lib/mongodb';
import { ALL_POSTS } from '@/data/campaignData';
import { ReviewDeckClient, ReviewSummaryItem } from '@/components/ReviewDeckClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Approval Deck — Infinio × GITEX Global 2026',
  description:
    'Review, comment, and approve social media posts and multi-platform variations for Infinio Technology Solutions.',
};

export default async function ReviewPage() {
  const db = await getDb();
  const byId = new Map<string, Record<string, unknown>>();

  if (db) {
    try {
      const docs = await db
        .collection('post_customizations')
        .find({}, { projection: { _id: 0 } })
        .toArray();
      for (const d of docs) {
        if (typeof d.postId === 'string') byId.set(d.postId, d);
      }
    } catch {
      // ignore
    }
  }

  const items: ReviewSummaryItem[] = ALL_POSTS.map((p) => {
    const doc = byId.get(p.id);
    return {
      postId: p.id,
      headline: (doc?.headline as string) || p.poster.headline,
      photoId: (doc?.photoId as string) || p.photoId,
      approvalStatus:
        (doc?.approvalStatus as ReviewSummaryItem['approvalStatus']) || 'pending',
      approvedBy: doc?.approvedBy as string | undefined,
      commentsCount: Array.isArray(doc?.comments) ? doc.comments.length : 0,
    };
  });

  return <ReviewDeckClient items={items} />;
}
