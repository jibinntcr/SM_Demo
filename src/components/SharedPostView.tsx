'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FolderArchive,
  Grid,
  Layers,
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
  captionOverrides: Record<string, string>;
}

const PLATFORM_META: Record<PlatformKey, { label: string; format: PosterFormatId }> = {
  linkedin: { label: 'LinkedIn', format: 'li-fb-feed' },
  instagram: { label: 'Instagram', format: 'ig-portrait' },
  facebook: { label: 'Facebook', format: 'ig-square' },
  twitter: { label: 'X / Twitter', format: 'x-landscape' },
};

interface SharedPostViewProps {
  post: ScheduledPost;
  custom: SharedPostCustomization;
}

export function SharedPostView({ post, custom }: SharedPostViewProps) {
  const [selectedFormatId, setSelectedFormatId] = useState<PosterFormatId>('ig-square');
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformKey>('linkedin');
  const [viewMode, setViewMode] = useState<'single' | 'all-sizes'>('single');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const currentFormat =
    POSTER_FORMATS.find((f) => f.id === selectedFormatId) || POSTER_FORMATS[0];
  const photo = PHOTO_LIBRARY.find((p) => p.id === custom.photoId) || PHOTO_LIBRARY[0];

  const collagePhotos = useMemo(() => {
    const ids = custom.collagePhotoIds?.length ? custom.collagePhotoIds : [photo.id];
    return ids.map((id) => {
      const ph = PHOTO_LIBRARY.find((p) => p.id === id) || PHOTO_LIBRARY[0];
      return { src: ph.src, focalX: ph.defaultFocalX, focalY: ph.defaultFocalY };
    });
  }, [custom.collagePhotoIds, photo.id]);

  const posterOptions = useMemo(
    () => ({
      format: currentFormat,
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
    [currentFormat, custom, collagePhotos, photo.src]
  );

  const platformData = post.platforms[selectedPlatform];
  const caption = custom.captionOverrides?.[selectedPlatform] ?? platformData.caption;

  const getShareUrl = () => {
    if (typeof window !== 'undefined') return `${window.location.origin}/p/${post.id}`;
    return `/p/${post.id}`;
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

  const handleNativeShare = async () => {
    const url = getShareUrl();
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${custom.headline} — Infinio × GITEX 2026`,
          text: `${custom.headline} | Infinio Technology Solutions at GITEX Global 2026`,
          url,
        });
        return;
      } catch {
        // user cancelled or unsupported
      }
    }
    handleCopy(url, 'share-url');
  };

  const handleDownloadSingle = async () => {
    setExporting(true);
    try {
      const { format, ...rest } = posterOptions;
      await downloadSinglePoster(post, format, rest);
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadPack = async () => {
    setExporting(true);
    try {
      const { format: _f, ...rest } = posterOptions;
      await downloadPostPackZip(post, rest);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F5FB] text-[#17152B]">
      <div className="h-1 w-full infinio-gradient-bg" />

      {/* Minimal Branded Share Header */}
      <header className="sticky top-0 z-30 border-b border-[#17152B]/8 bg-white/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-8">
          <div className="flex items-center gap-3.5">
            <Link href="/" className="flex items-center gap-3">
              <img
                src="/brand/infinio-logo-dark.png"
                alt="Infinio Technology Solutions"
                className="h-7 w-auto object-contain"
              />
            </Link>
            <div className="hidden h-6 w-px bg-[#17152B]/12 sm:block" />
            <div className="hidden sm:block">
              <div className="text-xs font-extrabold text-[#17152B]">
                {post.week === 0
                  ? `Unscheduled PR Repo • ${post.dateDisplay}`
                  : `Day ${String(post.dayNumber).padStart(2, '0')} • ${post.weekday}, ${post.dateDisplay}, 2026 (${post.slot})`}
              </div>
              <div className="text-[11px] text-[#64607D]">
                {custom.headline} • {BRAND_INFO.event}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleNativeShare}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#6B2FF5]/30 bg-[#ECE9F8]/70 px-3.5 py-2 text-xs font-bold text-[#6B2FF5] transition hover:bg-[#ECE9F8]"
            >
              {copiedKey === 'share-url' ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Link Copied!
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  Share Link
                </>
              )}
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#17152B]/10 bg-white px-3.5 py-2 text-xs font-semibold text-[#17152B] transition hover:border-[#6B2FF5]/40"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Posts
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1320px] px-4 py-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT: Poster Preview & Downloads */}
          <section className="rounded-3xl border border-[#17152B]/8 bg-white p-5 shadow-sm lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="rounded-lg bg-[#ECE9F8] px-2.5 py-1 text-xs font-bold text-[#6B2FF5]">
                  {post.pillar}
                </span>
                <h1 className="mt-2 font-display text-xl font-bold text-[#17152B]">
                  {custom.headline}
                </h1>
              </div>

              <div className="flex rounded-xl bg-[#F6F5FB] p-1">
                <button
                  onClick={() => setViewMode('single')}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    viewMode === 'single' ? 'bg-white text-[#17152B] shadow-sm' : 'text-[#64607D]'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  Preview
                </button>
                <button
                  onClick={() => setViewMode('all-sizes')}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    viewMode === 'all-sizes' ? 'bg-white text-[#17152B] shadow-sm' : 'text-[#64607D]'
                  }`}
                >
                  <Grid className="h-3.5 w-3.5" />
                  All 5 Sizes
                </button>
              </div>
            </div>

            {viewMode === 'single' ? (
              <>
                <div className="mb-4 flex flex-wrap gap-2">
                  {POSTER_FORMATS.map((fmt) => {
                    const active = fmt.id === selectedFormatId;
                    return (
                      <button
                        key={fmt.id}
                        onClick={() => setSelectedFormatId(fmt.id)}
                        className={`rounded-xl border px-3 py-1.5 text-left transition ${
                          active
                            ? 'border-[#6B2FF5] bg-[#6B2FF5] text-white shadow-sm'
                            : 'border-[#17152B]/10 bg-[#FAF9FE] text-[#17152B] hover:border-[#6B2FF5]/40'
                        }`}
                      >
                        <div className="text-xs font-bold">{fmt.shortLabel}</div>
                        <div className={`text-[10px] ${active ? 'text-white/80' : 'text-[#64607D]'}`}>
                          {fmt.width}×{fmt.height}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex min-h-[380px] items-center justify-center rounded-2xl border border-[#17152B]/8 bg-[radial-gradient(#dad6ec_1px,transparent_1px)] [background-size:18px_18px] p-5">
                  <div
                    className="overflow-hidden rounded-xl shadow-2xl shadow-[#17152B]/25 ring-1 ring-[#17152B]/10"
                    style={{
                      width:
                        currentFormat.height > currentFormat.width * 1.4
                          ? '270px'
                          : currentFormat.height > currentFormat.width
                          ? '355px'
                          : currentFormat.width > currentFormat.height * 1.3
                          ? '100%'
                          : '420px',
                      maxWidth: '100%',
                      aspectRatio: `${currentFormat.width} / ${currentFormat.height}`,
                    }}
                  >
                    <PosterCanvas options={posterOptions} className="h-full w-full" />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[#64607D]">
                    <strong className="text-[#17152B]">{currentFormat.label}</strong> •{' '}
                    {currentFormat.platforms}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={handleDownloadPack}
                      disabled={exporting}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#6B2FF5]/30 bg-[#ECE9F8]/70 px-3.5 py-2.5 text-xs font-bold text-[#6B2FF5] transition hover:bg-[#ECE9F8] disabled:opacity-60"
                    >
                      <FolderArchive className="h-4 w-4" />
                      Download All 5 Sizes + Copy (ZIP)
                    </button>
                    <button
                      onClick={handleDownloadSingle}
                      disabled={exporting}
                      className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-[#6B2FF5]/25 transition hover:opacity-95 disabled:opacity-60 infinio-gradient-bg"
                    >
                      <Download className="h-4 w-4" />
                      Download PNG ({currentFormat.width}×{currentFormat.height})
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {POSTER_FORMATS.map((fmt) => (
                  <div
                    key={fmt.id}
                    className="flex flex-col rounded-2xl border border-[#17152B]/8 bg-[#FAF9FE] p-3.5"
                  >
                    <div className="mb-2.5 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold text-[#17152B]">{fmt.label}</div>
                        <div className="text-[11px] text-[#64607D]">
                          {fmt.width}×{fmt.height}px
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          const { format: _f, ...rest } = posterOptions;
                          downloadSinglePoster(post, fmt, rest);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#6B2FF5] shadow-sm ring-1 ring-[#6B2FF5]/20 transition hover:bg-[#6B2FF5] hover:text-white"
                      >
                        <Download className="h-3.5 w-3.5" />
                        PNG
                      </button>
                    </div>
                    <div className="flex flex-1 items-center justify-center rounded-xl bg-white p-3">
                      <div
                        className="overflow-hidden rounded-lg shadow-md"
                        style={{
                          width: fmt.height > fmt.width * 1.4 ? '145px' : '100%',
                          maxHeight: '250px',
                          aspectRatio: `${fmt.width} / ${fmt.height}`,
                        }}
                      >
                        <PosterCanvas
                          options={{ ...posterOptions, format: fmt }}
                          className="h-full w-full"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* RIGHT: Platform Copy + Quick Share */}
          <section className="flex flex-col gap-4 lg:col-span-5">
            <div className="flex flex-1 flex-col rounded-3xl border border-[#17152B]/8 bg-white p-5 shadow-sm">
              <div className="mb-3.5 flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#17152B]">Ready-to-Post Copy</h2>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#64607D]">
                  <Clock className="h-3.5 w-3.5 text-[#6B2FF5]" />
                  {platformData.bestTime}
                </span>
              </div>

              <div className="mb-4 grid grid-cols-4 gap-1.5 rounded-2xl bg-[#F6F5FB] p-1">
                {(Object.keys(PLATFORM_META) as PlatformKey[]).map((key) => {
                  const meta = PLATFORM_META[key];
                  const active = selectedPlatform === key;
                  return (
                    <button
                      key={key}
                      onClick={() => {
                        setSelectedPlatform(key);
                        setSelectedFormatId(meta.format);
                      }}
                      className={`rounded-xl py-2 text-xs font-bold transition ${
                        active
                          ? 'bg-white text-[#17152B] shadow-sm ring-1 ring-[#17152B]/8'
                          : 'text-[#64607D] hover:text-[#17152B]'
                      }`}
                    >
                      {meta.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex-1 whitespace-pre-wrap rounded-2xl border border-[#17152B]/10 bg-[#FAF9FE] p-4 text-[13px] leading-relaxed text-[#17152B]">
                {caption}
              </div>

              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {platformData.hashtags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-[#ECE9F8] px-2.5 py-1 text-[11px] font-semibold text-[#6B2FF5]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <button
                onClick={() =>
                  handleCopy(
                    `${caption}\n\n${platformData.hashtags.join(' ')}`,
                    `copy_${selectedPlatform}`
                  )
                }
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#17152B] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#262244]"
              >
                {copiedKey === `copy_${selectedPlatform}` ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" />
                    Copied {PLATFORM_META[selectedPlatform].label} Post + Hashtags!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy {PLATFORM_META[selectedPlatform].label} Post + Hashtags
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#17152B]/8 bg-white px-5 py-4 shadow-sm">
              <div>
                <div className="text-xs font-bold text-[#17152B]">{BRAND_INFO.name}</div>
                <div className="text-[11px] text-[#64607D]">
                  {BRAND_INFO.website} • {BRAND_INFO.email}
                </div>
              </div>
              <a
                href="https://infinioai.com/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-xl bg-[#ECE9F8] px-3 py-1.5 text-xs font-bold text-[#6B2FF5] transition hover:bg-[#6B2FF5] hover:text-white"
              >
                Visit Website
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
