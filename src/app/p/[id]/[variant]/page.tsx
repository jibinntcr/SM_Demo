import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ALL_POSTS, PHOTO_LIBRARY, PosterTheme } from '@/data/campaignData';
import { getDb } from '@/lib/mongodb';
import {
  SharedPostCustomization,
  SharedPostView,
  VariantSlug,
} from '@/components/SharedPostView';
import { CollageLayout, FitMode } from '@/utils/posterRenderer';

export const dynamic = 'force-dynamic';

const VALID_VARIANTS = new Set<VariantSlug>(['li', 'ig', 'fb', 'x', 'story']);

const VARIANT_LABELS: Record<VariantSlug, string> = {
  li: 'LinkedIn (1200×630)',
  ig: 'Instagram (1080×1350)',
  fb: 'Facebook (1080×1080)',
  x: 'X / Twitter (1600×900)',
  story: 'Story / Reel (1080×1920)',
};

async function loadPostData(id: string) {
  const post = ALL_POSTS.find((p) => p.id === id);
  if (!post) return null;

  const ph = PHOTO_LIBRARY.find((p) => p.id === post.photoId) || PHOTO_LIBRARY[0];
  let custom: SharedPostCustomization = {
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
    approvalStatus: 'pending',
    approvedBy: undefined,
    approvedAt: undefined,
    comments: [],
    captionOverrides: {},
  };

  const db = await getDb();
  if (db) {
    try {
      const doc = await db
        .collection('post_customizations')
        .findOne({ postId: id }, { projection: { _id: 0 } });
      if (doc) {
        custom = {
          ...custom,
          photoId: (doc.photoId as string) ?? custom.photoId,
          focalX: typeof doc.focalX === 'number' ? doc.focalX : custom.focalX,
          focalY: typeof doc.focalY === 'number' ? doc.focalY : custom.focalY,
          theme: (doc.theme as PosterTheme) ?? custom.theme,
          fitMode: (doc.fitMode as FitMode) ?? custom.fitMode,
          collageLayout: (doc.collageLayout as CollageLayout) ?? custom.collageLayout,
          collagePhotoIds:
            Array.isArray(doc.collagePhotoIds) && doc.collagePhotoIds.length > 0
              ? (doc.collagePhotoIds as string[])
              : custom.collagePhotoIds,
          headline: (doc.headline as string) ?? custom.headline,
          subtitle: (doc.subtitle as string) ?? custom.subtitle,
          showSubtitle:
            typeof doc.showSubtitle === 'boolean' ? doc.showSubtitle : custom.showSubtitle,
          eventTag: (doc.eventTag as string) ?? custom.eventTag,
          website: (doc.website as string) ?? custom.website,
          status: (doc.status as SharedPostCustomization['status']) ?? custom.status,
          approvalStatus:
            (doc.approvalStatus as SharedPostCustomization['approvalStatus']) ??
            custom.approvalStatus,
          approvedBy: (doc.approvedBy as string | undefined) ?? custom.approvedBy,
          approvedAt: (doc.approvedAt as string | undefined) ?? custom.approvedAt,
          comments: Array.isArray(doc.comments)
            ? (doc.comments as SharedPostCustomization['comments'])
            : custom.comments,
          captionOverrides:
            (doc.captionOverrides as Record<string, string>) ?? custom.captionOverrides,
        };
      }
    } catch {
      // fallback
    }
  }

  return { post, custom };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string; variant: string }>;
}): Promise<Metadata> {
  const { id, variant } = await params;
  const v = variant.toLowerCase() as VariantSlug;
  if (!VALID_VARIANTS.has(v)) return { title: 'Post Not Found — Infinio' };

  const data = await loadPostData(id);
  if (!data) return { title: 'Post Not Found — Infinio' };

  const { custom } = data;
  const ph = PHOTO_LIBRARY.find((p) => p.id === custom.photoId) || PHOTO_LIBRARY[0];
  const title = `${custom.headline} [${VARIANT_LABELS[v]}] — Infinio × GITEX 2026`;
  const description = `${custom.subtitle} | Optimized for ${VARIANT_LABELS[v]} — Review & Approve`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: ph.src }],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ph.src],
    },
  };
}

export default async function VariantSharePage({
  params,
}: {
  params: Promise<{ id: string; variant: string }>;
}) {
  const { id, variant } = await params;
  const v = variant.toLowerCase() as VariantSlug;
  if (!VALID_VARIANTS.has(v)) notFound();

  const data = await loadPostData(id);
  if (!data) notFound();

  return <SharedPostView post={data.post} custom={data.custom} focusedVariant={v} />;
}
