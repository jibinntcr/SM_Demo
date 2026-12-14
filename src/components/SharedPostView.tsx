'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FolderArchive,
  Grid,
  LayoutGrid,
  Link2,
  MessageSquare,
  Send,
  Share2,
} from 'lucide-react';
import {
  BRAND_INFO,
  PHOTO_LIBRARY,
  POSTER_FORMATS,
  PlatformKey,
  PosterFormatId,
  PosterTheme,
  ScheduledPost,
} from '@/data/campaignData';
import { PosterCanvas } from '@/components/PosterCanvas';
import { CollageLayout, FitMode } from '@/utils/posterRenderer';
import { downloadPostPackZip, downloadSinglePoster } from '@/utils/exportHelpers';

export interface ReviewComment {
  id: string;
  author: string;
  text: string;
  action: 'comment' | 'approved' | 'changes_requested';
  createdAt: string;
}

export interface SharedPostCustomization {
  photoId: string;
  focalX: number;
  focalY: number;
  theme: PosterTheme;
  fitMode: FitMode;
  collageLayout: CollageLayout;
  collagePhotoIds: string[];
  headline: string;
  subtitle: string;
  showSubtitle: boolean;
  eventTag: string;
  website: string;
  status: 'ready' | 'scheduled' | 'posted';
  approvalStatus: 'pending' | 'approved' | 'changes_requested';
  approvedBy?: string;
  approvedAt?: string;
  comments: ReviewComment[];
  captionOverrides: Record<string, string>;
}

export type VariantSlug = 'li' | 'ig' | 'fb' | 'x' | 'story';

const PLATFORM_CARDS: {
  key: PlatformKey;
  slug: VariantSlug;
  label: string;
  handle: string;
  accent: string;
  formatId: PosterFormatId;
}[] = [
  {
    key: 'linkedin',
    slug: 'li',
    label: 'LinkedIn',
    handle: 'Infinio Technology Solutions • Company Page',
    accent: 'bg-[#0A66C2] text-white',
    formatId: 'li-fb-feed',
  },
  {
    key: 'instagram',
    slug: 'ig',
    label: 'Instagram',
    handle: '@infinioai • Feed Post (4:5)',
    accent: 'bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F77737] text-white',
    formatId: 'ig-portrait',
  },
  {
    key: 'facebook',
    slug: 'fb',
    label: 'Facebook',
    handle: 'Infinio Technology Solutions • Page Post',
    accent: 'bg-[#1877F2] text-white',
    formatId: 'ig-square',
  },
  {
    key: 'twitter',
    slug: 'x',
    label: 'X / Twitter',
    handle: '@infinioai • Widescreen Post',
    accent: 'bg-[#17152B] text-white',
    formatId: 'x-landscape',
  },
];

const FORMAT_TO_SLUG: Record<PosterFormatId, VariantSlug> = {
  'li-fb-feed': 'li',
  'ig-portrait': 'ig',
  'ig-square': 'fb',
  'x-landscape': 'x',
  'ig-story': 'story',
};

interface SharedPostViewProps {
  post: ScheduledPost;
  custom: SharedPostCustomization;
  focusedVariant?: VariantSlug;
}

export function SharedPostView({ post, custom, focusedVariant }: SharedPostViewProps) {
  const [viewMode, setViewMode] = useState<'variations' | 'all-sizes'>(
    focusedVariant === 'story' ? 'all-sizes' : 'variations'
  );
  const [activeFilter, setActiveFilter] = useState<'all' | VariantSlug>(focusedVariant || 'all');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  // Live MongoDB-backed Approval & Feedback state
  const [approvalStatus, setApprovalStatus] = useState<
    'pending' | 'approved' | 'changes_requested'
  >(custom.approvalStatus || 'pending');
  const [approvedBy, setApprovedBy] = useState<string | undefined>(custom.approvedBy);
  const [comments, setComments] = useState<ReviewComment[]>(custom.comments || []);
  const [reviewerName, setReviewerName] = useState<string>('');
  const [commentText, setCommentText] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const photo = PHOTO_LIBRARY.find((p) => p.id === custom.photoId) || PHOTO_LIBRARY[0];

  const collagePhotos = useMemo(() => {
    const ids = custom.collagePhotoIds?.length ? custom.collagePhotoIds : [photo.id];
    return ids.map((id) => {
      const ph = PHOTO_LIBRARY.find((p) => p.id === id) || PHOTO_LIBRARY[0];
      return { src: ph.src, focalX: ph.defaultFocalX, focalY: ph.defaultFocalY };
    });
  }, [custom.collagePhotoIds, photo.id]);

  const basePosterOptions = useMemo(
    () => ({
      theme: custom.theme,
      fitMode: custom.fitMode || 'smart',
      collageLayout: custom.collageLayout || 'single',
      collagePhotos,
      photoSrc: photo.src,
      focalX: custom.focalX,
      focalY: custom.focalY,
      headline: custom.headline,
      subtitle: custom.subtitle,
      showSubtitle: custom.showSubtitle,
      eventTag: custom.eventTag,
      website: custom.website,
    }),
    [custom, collagePhotos, photo.src]
  );

  const getShareUrl = (slug?: VariantSlug) => {
    const path = slug ? `/p/${post.id}/${slug}` : `/p/${post.id}`;
    if (typeof window !== 'undefined') return `${window.location.origin}${path}`;
    return path;
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore
    }
  };

  const submitReview = async (action: 'approved' | 'changes_requested' | 'comment') => {
    if (action === 'comment' && !commentText.trim()) return;
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/posts/${encodeURIComponent(post.id)}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          author: reviewerName.trim() || 'Reviewer',
          text: commentText.trim(),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.approvalStatus) setApprovalStatus(data.approvalStatus);
        if (data.approvedBy) setApprovedBy(data.approvedBy);
        if (Array.isArray(data.comments)) setComments(data.comments);
        setCommentText('');
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDownloadPack = async () => {
    setExporting(true);
    try {
      await downloadPostPackZip(post, basePosterOptions);
    } finally {
      setExporting(false);
    }
  };

  const statusBadge =
    approvalStatus === 'approved'
      ? {
          label: approvedBy ? `Approved by ${approvedBy}` : 'Approved',
          cls: 'border-emerald-200 bg-emerald-50 text-emerald-700',
          icon: <CheckCircle2 className="h-3.5 w-3.5" />,
        }
      : approvalStatus === 'changes_requested'
      ? {
          label: 'Changes Requested',
          cls: 'border-amber-200 bg-amber-50 text-amber-800',
          icon: <AlertCircle className="h-3.5 w-3.5" />,
        }
      : {
          label: 'Pending Approval',
          cls: 'border-[#6B2FF5]/25 bg-[#ECE9F8] text-[#6B2FF5]',
          icon: <Clock className="h-3.5 w-3.5" />,
        };

  return (
    <div className="min-h-screen bg-[#F6F5FB] text-[#17152B]">
      <div className="h-1 w-full infinio-gradient-bg" />

      {/* Typefully-Style Approval Header */}
      <header className="sticky top-0 z-30 border-b border-[#17152B]/8 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-8">
          <div className="flex items-center gap-3.5">
            <Link href="/" className="flex items-center">
              <img
                src="/brand/infinio-logo-dark.png"
                alt="Infinio Technology Solutions"
                className="h-7 w-auto object-contain"
              />
            </Link>
            <div className="hidden h-6 w-px bg-[#17152B]/12 sm:block" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold text-[#17152B]">
                  {post.week === 0
                    ? `Unscheduled Repo • ${post.dateDisplay}`
                    : `Day ${String(post.dayNumber).padStart(2, '0')} • ${post.weekday}, ${post.dateDisplay}, 2026 (${post.slot})`}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusBadge.cls}`}
                >
                  {statusBadge.icon}
                  {statusBadge.label}
                </span>
              </div>
              <div className="text-[11px] text-[#64607D]">
                {custom.headline} • Review & Approval Preview
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => submitReview('approved')}
              disabled={submittingReview}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Approve Post
            </button>
            <button
              onClick={() => submitReview('changes_requested')}
              disabled={submittingReview}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 transition hover:bg-amber-100 disabled:opacity-60"
            >
              <AlertCircle className="h-3.5 w-3.5" />
              Request Changes
            </button>
            <button
              onClick={() =>
                handleCopy(
                  getShareUrl(activeFilter === 'all' ? undefined : activeFilter),
                  'header-link'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#6B2FF5]/30 bg-[#ECE9F8]/70 px-3 py-2 text-xs font-bold text-[#6B2FF5] transition hover:bg-[#ECE9F8]"
            >
              {copiedKey === 'header-link' ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Copied!
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  Copy Link
                </>
              )}
            </button>
            <Link
              href="/review"
              className="inline-flex items-center gap-1 rounded-xl border border-[#17152B]/10 bg-white px-3 py-2 text-xs font-semibold text-[#17152B] transition hover:border-[#6B2FF5]/40"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Approval Deck
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-6 lg:px-8">
        {/* Top Mode & Download Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#17152B]/8 bg-white px-4 py-3 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-[#F6F5FB] p-1">
              <button
                onClick={() => setViewMode('variations')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                  viewMode === 'variations'
                    ? 'bg-white text-[#17152B] shadow-sm'
                    : 'text-[#64607D] hover:text-[#17152B]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5 text-[#6B2FF5]" />
                All 4 Platform Variations
              </button>
              <button
                onClick={() => setViewMode('all-sizes')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                  viewMode === 'all-sizes'
                    ? 'bg-white text-[#17152B] shadow-sm'
                    : 'text-[#64607D] hover:text-[#17152B]'
                }`}
              >
                <Grid className="h-3.5 w-3.5 text-[#6B2FF5]" />
                All 5 Poster Sizes & Downloads
              </button>
            </div>
            <span className="hidden text-xs text-[#64607D] md:inline">
              Previewing LinkedIn, Instagram, Facebook & X variations with native poster sizes
            </span>
          </div>

          <button
            onClick={handleDownloadPack}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm shadow-[#6B2FF5]/25 transition hover:opacity-95 disabled:opacity-60 infinio-gradient-bg"
          >
            <FolderArchive className="h-3.5 w-3.5" />
            {exporting ? 'Packaging ZIP...' : 'Download All 5 Sizes + Copy (ZIP)'}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* LEFT 8 COLS: Platform Variations OR All 5 Sizes */}
          <div className="xl:col-span-8">
            {viewMode === 'variations' ? (
              <div className="space-y-4">
                {activeFilter !== 'all' && (
                  <div className="flex items-center justify-between rounded-2xl border border-[#6B2FF5]/20 bg-[#ECE9F8]/60 px-4 py-2.5 text-xs">
                    <span className="font-bold text-[#17152B]">
                      Focused Variation:{' '}
                      <code className="rounded bg-white px-2 py-0.5 text-[#6B2FF5]">
                        /p/{post.id}/{activeFilter}
                      </code>
                    </span>
                    <button
                      onClick={() => setActiveFilter('all')}
                      className="font-bold text-[#6B2FF5] hover:underline"
                    >
                      Show All 4 Variations
                    </button>
                  </div>
                )}

                <div
                  className={`grid grid-cols-1 gap-5 ${
                    activeFilter === 'all' ? 'md:grid-cols-2' : ''
                  }`}
                >
                  {PLATFORM_CARDS.filter(
                    (c) => activeFilter === 'all' || c.slug === activeFilter
                  ).map((card) => {
                    const fmt =
                      POSTER_FORMATS.find((f) => f.id === card.formatId) || POSTER_FORMATS[0];
                    const pData = post.platforms[card.key];
                    const caption = custom.captionOverrides?.[card.key] ?? pData.caption;
                    const fullText = `${caption}\n\n${pData.hashtags.join(' ')}`;

                    return (
                      <article
                        key={card.key}
                        className="flex flex-col overflow-hidden rounded-3xl border border-[#17152B]/10 bg-white shadow-sm"
                      >
                        {/* Platform Ribbon Header */}
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#17152B]/8 px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold ${card.accent}`}
                            >
                              {card.label}
                            </span>
                            <span className="text-[11px] font-semibold text-[#64607D]">
                              {fmt.width}×{fmt.height}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() =>
                                handleCopy(getShareUrl(card.slug), `url_${card.key}`)
                              }
                              title={`Copy /p/${post.id}/${card.slug}`}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#F6F5FB] px-2 py-1 text-[11px] font-bold text-[#6B2FF5] transition hover:bg-[#ECE9F8]"
                            >
                              {copiedKey === `url_${card.key}` ? (
                                <>
                                  <Check className="h-3 w-3 text-emerald-600" />
                                  URL Copied
                                </>
                              ) : (
                                <>
                                  <Link2 className="h-3 w-3" />
                                  Copy URL
                                </>
                              )}
                            </button>
                            <button
                              onClick={() => handleCopy(fullText, `copy_${card.key}`)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#F6F5FB] px-2 py-1 text-[11px] font-bold text-[#17152B] transition hover:bg-[#ECE9F8] hover:text-[#6B2FF5]"
                            >
                              {copiedKey === `copy_${card.key}` ? (
                                <>
                                  <Check className="h-3 w-3 text-emerald-600" />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  Copy
                                </>
                              )}
                            </button>
                            <button
                              onClick={() => downloadSinglePoster(post, fmt, basePosterOptions)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#ECE9F8] px-2 py-1 text-[11px] font-bold text-[#6B2FF5] transition hover:bg-[#6B2FF5] hover:text-white"
                            >
                              <Download className="h-3 w-3" />
                              PNG
                            </button>
                          </div>
                        </div>

                      {/* Mockup Social Profile Header */}
                      <div className="flex items-center gap-2.5 px-4 pt-3.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F6F5FB] p-1.5 ring-1 ring-[#17152B]/10">
                          <img
                            src="/brand/infinio-symbol.png"
                            alt="Infinio"
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <span className="truncate text-xs font-extrabold text-[#17152B]">
                              {BRAND_INFO.name}
                            </span>
                            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#165DFF]" />
                          </div>
                          <div className="truncate text-[11px] text-[#64607D]">
                            {card.handle} • {pData.bestTime}
                          </div>
                        </div>
                      </div>

                      {/* Caption Preview */}
                      <div className="px-4 py-3 text-[12.5px] leading-relaxed text-[#17152B]">
                        <p className="whitespace-pre-wrap">{caption}</p>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {pData.hashtags.map((tag) => (
                            <span
                              key={tag}
                              className="text-[11px] font-semibold text-[#6B2FF5]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Native-Ratio Rendered Poster Preview */}
                      <div className="mt-auto border-t border-[#17152B]/8 bg-[#FAF9FE] p-3">
                        <div
                          className="mx-auto overflow-hidden rounded-xl shadow-md ring-1 ring-[#17152B]/10"
                          style={{
                            width: fmt.height > fmt.width ? '82%' : '100%',
                            aspectRatio: `${fmt.width} / ${fmt.height}`,
                          }}
                        >
                          <PosterCanvas
                            options={{ ...basePosterOptions, format: fmt }}
                            className="h-full w-full"
                          />
                        </div>
                      </div>
                    </article>
                  );
                })}
                </div>
              </div>
            ) : (
              /* ALL 5 POSTER SIZES & DOWNLOADS GRID */
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {POSTER_FORMATS.map((fmt) => {
                  const slug = FORMAT_TO_SLUG[fmt.id];
                  return (
                    <div
                      key={fmt.id}
                      className="flex flex-col rounded-3xl border border-[#17152B]/8 bg-white p-4 shadow-sm"
                    >
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-[#17152B]">{fmt.label}</div>
                          <div className="text-[11px] text-[#64607D]">
                            {fmt.width}×{fmt.height}px • /p/{post.id}/{slug}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleCopy(getShareUrl(slug), `size_url_${fmt.id}`)}
                            className="inline-flex items-center gap-1 rounded-xl bg-[#F6F5FB] px-2.5 py-1.5 text-xs font-bold text-[#6B2FF5] transition hover:bg-[#ECE9F8]"
                          >
                            {copiedKey === `size_url_${fmt.id}` ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Link2 className="h-3.5 w-3.5" />
                            )}
                            {copiedKey === `size_url_${fmt.id}` ? 'Copied' : 'URL'}
                          </button>
                          <button
                            onClick={() => downloadSinglePoster(post, fmt, basePosterOptions)}
                            className="inline-flex items-center gap-1 rounded-xl bg-[#ECE9F8] px-3 py-1.5 text-xs font-bold text-[#6B2FF5] transition hover:bg-[#6B2FF5] hover:text-white"
                          >
                            <Download className="h-3.5 w-3.5" />
                            PNG
                          </button>
                        </div>
                      </div>
                    <div className="flex flex-1 items-center justify-center rounded-2xl bg-[#FAF9FE] p-4">
                      <div
                        className="overflow-hidden rounded-xl shadow-lg ring-1 ring-[#17152B]/10"
                        style={{
                          width: fmt.height > fmt.width * 1.4 ? '180px' : '100%',
                          aspectRatio: `${fmt.width} / ${fmt.height}`,
                        }}
                      >
                        <PosterCanvas
                          options={{ ...basePosterOptions, format: fmt }}
                          className="h-full w-full"
                        />
                      </div>
                    </div>
                  </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT 4 COLS: Approval & Reviewer Feedback Thread (MongoDB) */}
          <aside className="xl:col-span-4">
            <div className="sticky top-20 flex flex-col gap-4 rounded-3xl border border-[#17152B]/10 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-[#6B2FF5]" />
                  <h2 className="text-sm font-extrabold text-[#17152B]">
                    Review & Approval
                  </h2>
                </div>
                <span className="text-[11px] font-semibold text-[#64607D]">
                  {comments.length} {comments.length === 1 ? 'note' : 'notes'}
                </span>
              </div>

              {/* Reviewer Inputs */}
              <div className="space-y-2.5 rounded-2xl bg-[#FAF9FE] p-3.5">
                <input
                  type="text"
                  placeholder="Your name (e.g., Jibin, Marketing Lead)"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  className="w-full rounded-xl border border-[#17152B]/12 bg-white px-3 py-2 text-xs font-semibold text-[#17152B] focus:border-[#6B2FF5] focus:outline-none"
                />
                <textarea
                  rows={3}
                  placeholder="Leave approval note or requested changes..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="w-full resize-none rounded-xl border border-[#17152B]/12 bg-white px-3 py-2 text-xs text-[#17152B] focus:border-[#6B2FF5] focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => submitReview('approved')}
                    disabled={submittingReview}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve
                  </button>
                  <button
                    onClick={() => submitReview('changes_requested')}
                    disabled={submittingReview}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 transition hover:bg-amber-100 disabled:opacity-60"
                  >
                    <AlertCircle className="h-3.5 w-3.5" />
                    Request Edits
                  </button>
                </div>
                <button
                  onClick={() => submitReview('comment')}
                  disabled={submittingReview || !commentText.trim()}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#17152B] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#2a254d] disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  Post Comment Only
                </button>
              </div>

              {/* Activity & Comment Timeline */}
              <div className="max-h-[360px] space-y-2.5 overflow-y-auto pr-1">
                {comments.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-[#17152B]/12 py-6 text-center text-xs text-[#64607D]">
                    No review notes yet. Approve or leave feedback above.
                  </p>
                ) : (
                  [...comments].reverse().map((c) => (
                    <div
                      key={c.id}
                      className="rounded-2xl border border-[#17152B]/8 bg-[#FAF9FE] p-3"
                    >
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#17152B]">{c.author}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                            c.action === 'approved'
                              ? 'bg-emerald-100 text-emerald-700'
                              : c.action === 'changes_requested'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-[#ECE9F8] text-[#6B2FF5]'
                          }`}
                        >
                          {c.action.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-[#433F5E]">{c.text}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Direct Minimal URL Box */}
              <div className="border-t border-[#17152B]/8 pt-3">
                <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#64607D]">
                  Minimal Share URL
                </div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 truncate rounded-xl bg-[#F6F5FB] px-3 py-2 text-xs font-bold text-[#17152B]">
                    /p/{post.id}
                  </code>
                  <button
                    onClick={() => handleCopy(getShareUrl(), 'side-url')}
                    className="rounded-xl bg-[#ECE9F8] px-3 py-2 text-xs font-bold text-[#6B2FF5] transition hover:bg-[#6B2FF5] hover:text-white"
                  >
                    {copiedKey === 'side-url' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
