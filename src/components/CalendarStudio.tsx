'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Database,
  Download,
  ExternalLink,
  FolderArchive,
  Grid,
  Image as ImageIcon,
  Layers,
  Link2,
  Moon,
  Palette,
  RotateCcw,
  Share2,
  Sparkles,
  Sun,
  Type,
} from 'lucide-react';
import {
  ALL_POSTS,
  BRAND_INFO,
  COLLAGE_POSTS,
  PHOTO_LIBRARY,
  POSTER_FORMATS,
  PlatformKey,
  PosterFormatId,
  PosterTheme,
  SCHEDULED_POSTS,
  ScheduledPost,
  VAULT_POSTS,
} from '@/data/campaignData';
import { PosterCanvas } from '@/components/PosterCanvas';
import { CollageLayout, FitMode } from '@/utils/posterRenderer';
import {
  downloadCalendarCSV,
  downloadPostPackZip,
  downloadSinglePoster,
  downloadWeekPackZip,
} from '@/utils/exportHelpers';

interface PostCustomization {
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

const PLATFORM_META: Record<
  PlatformKey,
  { label: string; recommendedFormat: PosterFormatId }
> = {
  linkedin: { label: 'LinkedIn', recommendedFormat: 'li-fb-feed' },
  instagram: { label: 'Instagram', recommendedFormat: 'ig-portrait' },
  facebook: { label: 'Facebook', recommendedFormat: 'ig-square' },
  twitter: { label: 'X / Twitter', recommendedFormat: 'x-landscape' },
};

const THEME_OPTIONS: { id: PosterTheme; name: string; desc: string }[] = [
  { id: 'press-minimal', name: 'Press Minimal', desc: 'Full-bleed PR photo + clean type' },
  { id: 'gallery-white', name: 'Gallery White', desc: 'Fine-art frame, zero text on photo' },
  { id: 'editorial-split', name: 'Editorial Split', desc: 'Obsidian PR card, ideal for portraits' },
  { id: 'luminous-pr', name: 'Luminous PR', desc: 'Dark frame + Infinio gradient hairline' },
];

function buildInitialState(): Record<string, PostCustomization> {
  const map: Record<string, PostCustomization> = {};
  for (const post of ALL_POSTS) {
    const ph = PHOTO_LIBRARY.find((p) => p.id === post.photoId) || PHOTO_LIBRARY[0];
    map[post.id] = {
      photoId: ph.id,
      focalX: ph.defaultFocalX,
      focalY: ph.defaultFocalY,
      theme: post.defaultTheme,
      fitMode: 'smart',
      collageLayout: post.defaultCollageLayout || 'single',
      collagePhotoIds: post.defaultCollagePhotoIds || [ph.id, 'p01', 'v04', 'v10'],
      headline: post.poster.headline,
      subtitle: post.poster.subtitle,
      showSubtitle: true,
      eventTag: post.poster.eventTag,
      website: post.poster.website,
      status: 'ready',
      captionOverrides: {},
    };
  }
  return map;
}

export function CalendarStudio() {
  const [activeTab, setActiveTab] = useState<'week1' | 'week2' | 'repo'>('week1');
  const [repoFilter, setRepoFilter] = useState<'all' | 'collages' | 'single'>('all');
  const [activeCollageSlot, setActiveCollageSlot] = useState<number>(0);
  const [showShareBar, setShowShareBar] = useState<boolean>(true);
  const [selectedPostId, setSelectedPostId] = useState<string>(ALL_POSTS[0].id);
  const [selectedFormatId, setSelectedFormatId] = useState<PosterFormatId>('ig-square');
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformKey>('linkedin');
  const [studioView, setStudioView] = useState<'single' | 'all-sizes'>('single');
  const [editorTab, setEditorTab] = useState<'style' | 'text' | 'photo'>('style');

  const [customizations, setCustomizations] = useState<Record<string, PostCustomization>>(
    () => buildInitialState()
  );
  const [dbStatus, setDbStatus] = useState<'loading' | 'mongodb' | 'local'>('loading');
  const [saving, setSaving] = useState(false);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [exportState, setExportState] = useState<{ active: boolean; label: string; pct: number }>({
    active: false,
    label: '',
    pct: 0,
  });

  const saveTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  // Load persisted state from Next.js + MongoDB API on mount
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/posts', { cache: 'no-store' });
        if (!res.ok) throw new Error('API error');
        const data = await res.json();
        if (!active) return;

        if (Array.isArray(data.items)) {
          const base = buildInitialState();
          for (const item of data.items) {
            if (item.postId && base[item.postId]) {
              base[item.postId] = {
                ...base[item.postId],
                photoId: item.photoId ?? base[item.postId].photoId,
                focalX: typeof item.focalX === 'number' ? item.focalX : base[item.postId].focalX,
                focalY: typeof item.focalY === 'number' ? item.focalY : base[item.postId].focalY,
                theme: (item.theme as PosterTheme) ?? base[item.postId].theme,
                fitMode: (item.fitMode as FitMode) ?? base[item.postId].fitMode,
                collageLayout:
                  (item.collageLayout as CollageLayout) ?? base[item.postId].collageLayout,
                collagePhotoIds:
                  Array.isArray(item.collagePhotoIds) && item.collagePhotoIds.length > 0
                    ? item.collagePhotoIds
                    : base[item.postId].collagePhotoIds,
                headline: item.headline ?? base[item.postId].headline,
                subtitle: item.subtitle ?? base[item.postId].subtitle,
                showSubtitle:
                  typeof item.showSubtitle === 'boolean'
                    ? item.showSubtitle
                    : base[item.postId].showSubtitle,
                eventTag: item.eventTag ?? base[item.postId].eventTag,
                website: item.website ?? base[item.postId].website,
                status: item.status ?? base[item.postId].status,
                captionOverrides: item.captionOverrides || {},
              };
            }
          }
          setCustomizations(base);
        }
        setDbStatus(data.dbConnected ? 'mongodb' : 'local');
      } catch {
        if (active) setDbStatus('local');
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const persistPostPatch = useCallback((postId: string, nextDoc: PostCustomization) => {
    if (saveTimersRef.current[postId]) {
      clearTimeout(saveTimersRef.current[postId]);
    }
    setSaving(true);
    saveTimersRef.current[postId] = setTimeout(async () => {
      try {
        await fetch(`/api/posts/${encodeURIComponent(postId)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(nextDoc),
        });
      } catch (err) {
        console.error('Persist error:', err);
      } finally {
        setSaving(false);
      }
    }, 350);
  }, []);

  const filteredRepoPosts = useMemo(() => {
    if (repoFilter === 'collages') return COLLAGE_POSTS;
    if (repoFilter === 'single') return VAULT_POSTS.filter((p) => !p.id.startsWith('collage-'));
    return VAULT_POSTS;
  }, [repoFilter]);

  const activeList = useMemo(
    () => (activeTab === 'repo' ? filteredRepoPosts : SCHEDULED_POSTS),
    [activeTab, filteredRepoPosts]
  );

  const currentIndex = useMemo(
    () => Math.max(0, ALL_POSTS.findIndex((p) => p.id === selectedPostId)),
    [selectedPostId]
  );
  const currentPost: ScheduledPost = ALL_POSTS[currentIndex] || ALL_POSTS[0];
  const currentCustom = customizations[currentPost.id];
  const currentFormat =
    POSTER_FORMATS.find((f) => f.id === selectedFormatId) || POSTER_FORMATS[0];
  const currentPhoto =
    PHOTO_LIBRARY.find((p) => p.id === currentCustom.photoId) || PHOTO_LIBRARY[0];

  const weekDays = useMemo(() => {
    const wk = activeTab === 'week2' ? 2 : 1;
    const weekPosts = SCHEDULED_POSTS.filter((p) => p.week === wk);
    const daysMap = new Map<
      number,
      {
        dayNumber: number;
        dateDisplay: string;
        weekday: string;
        dateISO: string;
        am?: ScheduledPost;
        pm?: ScheduledPost;
      }
    >();
    for (const p of weekPosts) {
      if (!daysMap.has(p.dayNumber)) {
        daysMap.set(p.dayNumber, {
          dayNumber: p.dayNumber,
          dateDisplay: p.dateDisplay,
          weekday: p.weekday,
          dateISO: p.dateISO,
        });
      }
      const entry = daysMap.get(p.dayNumber)!;
      if (p.slot === 'AM') entry.am = p;
      else entry.pm = p;
    }
    return Array.from(daysMap.values());
  }, [activeTab]);

  const postedCount = useMemo(
    () =>
      SCHEDULED_POSTS.filter((p) => customizations[p.id]?.status === 'posted').length,
    [customizations]
  );

  const selectPost = (post: ScheduledPost) => {
    setSelectedPostId(post.id);
    if (post.week === 0) setActiveTab('repo');
    else if (post.week === 1) setActiveTab('week1');
    else setActiveTab('week2');
  };

  const stepPost = (delta: number) => {
    const idx = activeList.findIndex((p) => p.id === selectedPostId);
    const baseIdx = idx >= 0 ? idx : 0;
    const nextIdx = (baseIdx + delta + activeList.length) % activeList.length;
    selectPost(activeList[nextIdx]);
  };

  const updatePostCustom = (postId: string, patch: Partial<PostCustomization>) => {
    setCustomizations((prev) => {
      const next = { ...prev[postId], ...patch };
      persistPostPatch(postId, next);
      return { ...prev, [postId]: next };
    });
  };

  const updateCurrentCustom = (patch: Partial<PostCustomization>) => {
    updatePostCustom(currentPost.id, patch);
  };

  const resetCurrentPost = () => {
    const def = buildInitialState()[currentPost.id];
    updatePostCustom(currentPost.id, def);
  };

  const cycleStatus = (postId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const order: PostCustomization['status'][] = ['ready', 'scheduled', 'posted'];
    const cur = customizations[postId].status;
    const next = order[(order.indexOf(cur) + 1) % order.length];
    updatePostCustom(postId, { status: next });
  };

  const resolveCollagePhotos = useCallback((ids: string[]) => {
    return ids.map((id) => {
      const ph = PHOTO_LIBRARY.find((p) => p.id === id) || PHOTO_LIBRARY[0];
      return { src: ph.src, focalX: ph.defaultFocalX, focalY: ph.defaultFocalY };
    });
  }, []);

  const posterOptions = useMemo(
    () => ({
      format: currentFormat,
      theme: currentCustom.theme,
      fitMode: currentCustom.fitMode || 'smart',
      collageLayout: currentCustom.collageLayout || 'single',
      collagePhotos: resolveCollagePhotos(currentCustom.collagePhotoIds || [currentPhoto.id]),
      photoSrc: currentPhoto.src,
      focalX: currentCustom.focalX,
      focalY: currentCustom.focalY,
      headline: currentCustom.headline,
      subtitle: currentCustom.subtitle,
      showSubtitle: currentCustom.showSubtitle,
      eventTag: currentCustom.eventTag,
      website: currentCustom.website,
    }),
    [currentFormat, currentCustom, currentPhoto, resolveCollagePhotos]
  );

  const platformData = currentPost.platforms[selectedPlatform];
  const activeCaption =
    currentCustom.captionOverrides?.[selectedPlatform] ?? platformData.caption;

  const getPostShareUrl = (postId: string, variant?: 'li' | 'ig' | 'fb' | 'x' | 'story') => {
    const path = variant ? `/p/${postId}/${variant}` : `/p/${postId}`;
    if (typeof window !== 'undefined') return `${window.location.origin}${path}`;
    return path;
  };

  const formatToVariantSlug = (fmtId: PosterFormatId): 'li' | 'ig' | 'fb' | 'x' | 'story' => {
    if (fmtId === 'li-fb-feed') return 'li';
    if (fmtId === 'ig-portrait') return 'ig';
    if (fmtId === 'ig-square') return 'fb';
    if (fmtId === 'x-landscape') return 'x';
    return 'story';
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

  const handleDownloadSingle = async () => {
    setExportState({ active: true, label: `Exporting ${currentFormat.shortLabel}...`, pct: 45 });
    try {
      const { format, ...rest } = posterOptions;
      await downloadSinglePoster(currentPost, format, rest);
    } finally {
      setExportState({ active: false, label: '', pct: 0 });
    }
  };

  const handleDownloadPostPack = async () => {
    setExportState({
      active: true,
      label: `Packaging ${currentPost.dateDisplay} ${currentPost.slot} (5 sizes + copy)...`,
      pct: 15,
    });
    try {
      const { format: _f, ...rest } = posterOptions;
      await downloadPostPackZip(currentPost, rest, (pct) =>
        setExportState({
          active: true,
          label: `Rendering all 5 sizes... ${pct}%`,
          pct,
        })
      );
    } finally {
      setExportState({ active: false, label: '', pct: 0 });
    }
  };

  const handleDownloadSectionZip = async () => {
    const targetPosts =
      activeTab === 'repo'
        ? filteredRepoPosts
        : SCHEDULED_POSTS.filter((p) => p.week === (activeTab === 'week2' ? 2 : 1));
    const label =
      activeTab === 'repo'
        ? `Unscheduled_Repo_${repoFilter}_${currentFormat.id}`
        : `Week${activeTab === 'week2' ? 2 : 1}_${currentFormat.id}`;
    setExportState({
      active: true,
      label: `Rendering ${targetPosts.length} posters (${currentFormat.shortLabel})...`,
      pct: 5,
    });
    try {
      await downloadWeekPackZip(
        targetPosts,
        label,
        (post) => {
          const c = customizations[post.id];
          const ph = PHOTO_LIBRARY.find((x) => x.id === c.photoId) || PHOTO_LIBRARY[0];
          return {
            photoSrc: ph.src,
            focalX: c.focalX,
            focalY: c.focalY,
            theme: c.theme,
            fitMode: c.fitMode || 'smart',
            collageLayout: c.collageLayout || 'single',
            collagePhotos: resolveCollagePhotos(c.collagePhotoIds || [ph.id]),
            headline: c.headline,
            subtitle: c.subtitle,
            showSubtitle: c.showSubtitle,
            eventTag: c.eventTag,
            website: c.website,
          };
        },
        currentFormat,
        (pct, progressLabel) => setExportState({ active: true, label: progressLabel, pct })
      );
    } finally {
      setExportState({ active: false, label: '', pct: 0 });
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F5FB] text-[#17152B]">
      <div className="h-1 w-full infinio-gradient-bg" />

      <header className="sticky top-0 z-30 border-b border-[#17152B]/8 bg-white/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-8">
          <div className="flex items-center gap-3.5">
            <img
              src="/brand/infinio-logo-dark.png"
              alt="Infinio Technology Solutions"
              className="h-7 w-auto object-contain"
            />
            <div className="hidden h-6 w-px bg-[#17152B]/12 sm:block" />
            <div className="hidden sm:block">
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold tracking-tight text-[#17152B]">
                  GITEX Global 2026 — PR Content Calendar
                </span>
                <span className="rounded-full bg-[#ECE9F8] px-2.5 py-0.5 text-[11px] font-bold text-[#6B2FF5]">
                  80 Photos • 61 Repo (12 Collages)
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    dbStatus === 'mongodb'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  <Database className="h-3 w-3" />
                  {saving
                    ? 'Saving...'
                    : dbStatus === 'mongodb'
                    ? 'MongoDB Synced'
                    : dbStatus === 'loading'
                    ? 'Connecting...'
                    : 'Local Mode'}
                </span>
              </div>
              <p className="text-[11px] text-[#64607D]">
                2 Weeks (Dec 14–27, 2026) • 2 Posts/Day (28 Slots) • {postedCount}/28 Posted
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/review"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#6B2FF5]/30 bg-[#ECE9F8]/70 px-3 py-2 text-xs font-bold text-[#6B2FF5] transition hover:bg-[#ECE9F8]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Approval Deck (/review)
            </a>
            <a
              href="https://infinioai.com/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-xl border border-[#17152B]/10 bg-white px-3 py-2 text-xs font-semibold text-[#17152B] transition hover:border-[#6B2FF5]/40 hover:text-[#6B2FF5]"
            >
              infinioai.com
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              onClick={() => downloadCalendarCSV(ALL_POSTS)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#17152B]/10 bg-white px-3 py-2 text-xs font-semibold text-[#17152B] transition hover:border-[#6B2FF5]/40 hover:bg-[#F6F5FB]"
            >
              <Calendar className="h-3.5 w-3.5 text-[#6B2FF5]" />
              Export All CSV
            </button>
            <button
              onClick={handleDownloadSectionZip}
              disabled={exportState.active}
              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white shadow-sm shadow-[#6B2FF5]/25 transition hover:opacity-95 disabled:opacity-60 infinio-gradient-bg"
            >
              <FolderArchive className="h-3.5 w-3.5" />
              {activeTab === 'repo'
                ? `Download ${filteredRepoPosts.length} Repo (${currentFormat.shortLabel})`
                : `Download Week ${activeTab === 'week2' ? 2 : 1} (${currentFormat.shortLabel})`}
            </button>
          </div>
        </div>

        {exportState.active && (
          <div className="border-t border-[#6B2FF5]/15 bg-[#ECE9F8]/90 px-5 py-2">
            <div className="mx-auto flex max-w-[1480px] items-center justify-between gap-4 text-xs font-semibold text-[#17152B]">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 animate-ping rounded-full bg-[#6B2FF5]" />
                {exportState.label}
              </span>
              <div className="h-1.5 w-48 overflow-hidden rounded-full bg-white">
                <div
                  className="h-full rounded-full transition-all duration-300 infinio-gradient-bg"
                  style={{ width: `${exportState.pct}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-[1480px] px-4 py-5 lg:px-8">
        {/* 2-WEEK CALENDAR */}
        <section className="mb-6 rounded-3xl border border-[#17152B]/8 bg-white p-4 shadow-sm">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex flex-wrap rounded-xl bg-[#F6F5FB] p-1">
                <button
                  onClick={() => {
                    setActiveTab('week1');
                    if (currentPost.week !== 1) setSelectedPostId(SCHEDULED_POSTS[0].id);
                  }}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                    activeTab === 'week1'
                      ? 'bg-white text-[#17152B] shadow-sm'
                      : 'text-[#64607D] hover:text-[#17152B]'
                  }`}
                >
                  Week 1 • Dec 14–20
                </button>
                <button
                  onClick={() => {
                    setActiveTab('week2');
                    if (currentPost.week !== 2) setSelectedPostId(SCHEDULED_POSTS[14].id);
                  }}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                    activeTab === 'week2'
                      ? 'bg-white text-[#17152B] shadow-sm'
                      : 'text-[#64607D] hover:text-[#17152B]'
                  }`}
                >
                  Week 2 • Dec 21–27
                </button>
                <button
                  onClick={() => {
                    setActiveTab('repo');
                    if (currentPost.week !== 0) setSelectedPostId(VAULT_POSTS[0].id);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                    activeTab === 'repo'
                      ? 'bg-[#6B2FF5] text-white shadow-sm'
                      : 'text-[#6B2FF5] hover:bg-white/70'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Poster Repo • {VAULT_POSTS.length} Unscheduled
                </button>
              </div>
              <span className="hidden text-xs font-medium text-[#64607D] xl:inline">
                {activeTab === 'repo'
                  ? 'Ready-to-use GITEX & Dubai PR posters — unassigned to dates so you can schedule them anytime'
                  : 'Click any Morning (AM) or Evening (PM) card to preview, customize & download'}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => stepPost(-1)}
                className="inline-flex items-center gap-1 rounded-xl border border-[#17152B]/10 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#17152B] transition hover:border-[#6B2FF5]/40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <span className="px-2 text-xs font-bold text-[#64607D]">
                {activeTab === 'repo'
                  ? `Repo ${Math.max(1, filteredRepoPosts.findIndex((p) => p.id === selectedPostId) + 1)} / ${filteredRepoPosts.length}`
                  : `Post ${Math.max(1, SCHEDULED_POSTS.findIndex((p) => p.id === selectedPostId) + 1)} / ${SCHEDULED_POSTS.length}`}
              </span>
              <button
                onClick={() => stepPost(1)}
                className="inline-flex items-center gap-1 rounded-xl border border-[#17152B]/10 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#17152B] transition hover:border-[#6B2FF5]/40"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {activeTab === 'repo' ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-xl bg-[#F6F5FB] p-1">
                  {(
                    [
                      { id: 'all', label: `All Repo (${VAULT_POSTS.length})` },
                      { id: 'collages', label: `Multi-Photo Collages (${COLLAGE_POSTS.length})` },
                      {
                        id: 'single',
                        label: `Single PR Posters (${VAULT_POSTS.length - COLLAGE_POSTS.length})`,
                      },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setRepoFilter(f.id)}
                      className={`rounded-lg px-3 py-1 text-[11px] font-bold transition ${
                        repoFilter === f.id
                          ? 'bg-white text-[#6B2FF5] shadow-sm'
                          : 'text-[#64607D] hover:text-[#17152B]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] font-medium text-[#64607D]">
                  Scroll to browse all {filteredRepoPosts.length} unscheduled posters — assign dates later
                </span>
              </div>

              <div className="grid max-h-[300px] grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-8">
                {filteredRepoPosts.map((post) => {
                  const active = post.id === selectedPostId;
                  const c = customizations[post.id];
                  const ph = PHOTO_LIBRARY.find((p) => p.id === c.photoId) || PHOTO_LIBRARY[0];
                  const isCollage = c.collageLayout && c.collageLayout !== 'single';
                  return (
                    <button
                      key={post.id}
                      onClick={() => selectPost(post)}
                      className={`group flex flex-col gap-1.5 rounded-xl border p-2 text-left transition-all ${
                        active
                          ? 'border-[#6B2FF5] bg-white shadow-md shadow-[#6B2FF5]/15 ring-2 ring-[#6B2FF5]/20'
                          : 'border-[#17152B]/8 bg-[#FAF9FE] hover:border-[#6B2FF5]/35 hover:bg-white'
                      }`}
                    >
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate text-[10px] font-extrabold text-[#6B2FF5]">
                        {post.dateDisplay}
                      </span>
                      <div className="flex items-center gap-1">
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopy(getPostShareUrl(post.id), `card_share_${post.id}`);
                          }}
                          title={`Copy share link /p/${post.id}`}
                          className="rounded p-0.5 text-[#64607D] opacity-70 transition hover:bg-[#ECE9F8] hover:text-[#6B2FF5] hover:opacity-100"
                        >
                          {copiedKey === `card_share_${post.id}` ? (
                            <Check className="h-3 w-3 text-emerald-600" />
                          ) : (
                            <Link2 className="h-3 w-3" />
                          )}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                            isCollage
                              ? 'bg-[#6B2FF5] text-white'
                              : 'bg-[#ECE9F8] text-[#64607D]'
                          }`}
                        >
                          {isCollage ? c.collageLayout.replace('collage-', '') + 'P' : 'No Date'}
                        </span>
                      </div>
                    </div>
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#17152B]/5">
                        {isCollage && c.collagePhotoIds?.length >= 2 ? (
                          <div className="grid h-full w-full grid-cols-2 gap-[1.5px] bg-[#17152B]/20">
                            {c.collagePhotoIds.slice(0, 4).map((cid, idx) => {
                              const cph =
                                PHOTO_LIBRARY.find((p) => p.id === cid) || PHOTO_LIBRARY[0];
                              return (
                                <img
                                  key={`${cid}_${idx}`}
                                  src={cph.src}
                                  alt=""
                                  className="h-full w-full object-cover"
                                />
                              );
                            })}
                          </div>
                        ) : (
                          <img
                            src={ph.src}
                            alt={c.headline}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                            style={{
                              objectPosition: `${c.focalX * 100}% ${c.focalY * 100}%`,
                            }}
                          />
                        )}
                      </div>
                      <div className="truncate text-[11px] font-bold text-[#17152B]">
                        {c.headline}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7">
            {weekDays.map((day) => (
              <div
                key={day.dayNumber}
                className="flex flex-col gap-2 rounded-2xl border border-[#17152B]/8 bg-[#FAF9FE] p-2.5"
              >
                <div className="flex items-center justify-between px-0.5">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#6B2FF5]">
                    {day.weekday}
                  </span>
                  <span className="text-xs font-bold text-[#17152B]">{day.dateDisplay}</span>
                </div>

                {[day.am, day.pm].map((post) => {
                  if (!post) return null;
                  const active = post.id === selectedPostId;
                  const c = customizations[post.id];
                  const ph = PHOTO_LIBRARY.find((p) => p.id === c.photoId) || PHOTO_LIBRARY[0];
                  const dotColor =
                    c.status === 'posted'
                      ? 'bg-emerald-500'
                      : c.status === 'scheduled'
                      ? 'bg-blue-500'
                      : 'bg-[#6B2FF5]/40';

                  return (
                    <button
                      key={post.id}
                      onClick={() => selectPost(post)}
                      className={`group relative flex flex-col gap-1.5 rounded-xl border p-2 text-left transition-all ${
                        active
                          ? 'border-[#6B2FF5] bg-white shadow-md shadow-[#6B2FF5]/15 ring-2 ring-[#6B2FF5]/20'
                          : 'border-[#17152B]/8 bg-white/85 hover:border-[#6B2FF5]/35 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#64607D]">
                          {post.slot === 'AM' ? (
                            <Sun className="h-3 w-3 text-amber-500" />
                          ) : (
                            <Moon className="h-3 w-3 text-indigo-500" />
                          )}
                          {post.slot}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopy(getPostShareUrl(post.id), `card_share_${post.id}`);
                            }}
                            title={`Copy share link /p/${post.id}`}
                            className="rounded p-0.5 text-[#64607D] opacity-65 transition hover:bg-[#ECE9F8] hover:text-[#6B2FF5] hover:opacity-100"
                          >
                            {copiedKey === `card_share_${post.id}` ? (
                              <Check className="h-3 w-3 text-emerald-600" />
                            ) : (
                              <Link2 className="h-3 w-3" />
                            )}
                          </span>
                          <span
                            onClick={(e) => cycleStatus(post.id, e)}
                            title={`Status: ${c.status} (click to change)`}
                            className={`h-2 w-2 rounded-full ${dotColor}`}
                          />
                        </div>
                      </div>

                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#17152B]/5">
                        <img
                          src={ph.src}
                          alt={c.headline}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          style={{
                            objectPosition: `${c.focalX * 100}% ${c.focalY * 100}%`,
                          }}
                        />
                        {post.bonusPhotoId && (
                          <span className="absolute bottom-1 right-1 rounded bg-[#17152B]/80 px-1.5 py-0.5 text-[9px] font-bold text-white">
                            +1 Slide
                          </span>
                        )}
                      </div>

                      <div className="truncate text-[11px] font-bold text-[#17152B]">
                        {c.headline}
                      </div>
                    </button>
                  );
                })}
              </div>
            ))}
            </div>
          )}
        </section>

        {/* WORKSPACE */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* LEFT: STUDIO */}
          <section className="flex flex-col gap-4 xl:col-span-7">
            <div className="rounded-3xl border border-[#17152B]/8 bg-white p-5 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-[#ECE9F8] px-2.5 py-1 text-xs font-bold text-[#6B2FF5]">
                    {currentPost.week === 0
                      ? `Unscheduled Poster Repo • ${currentPost.dateDisplay}`
                      : `Day ${String(currentPost.dayNumber).padStart(2, '0')} • ${currentPost.weekday}, ${currentPost.dateDisplay} (${currentPost.slot})`}
                  </span>
                  <span className="rounded-lg bg-[#F6F5FB] px-2.5 py-1 text-xs font-semibold text-[#64607D]">
                    {currentPost.pillar}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {currentPost.bonusPhotoId && (
                    <div className="flex rounded-xl bg-[#ECE9F8]/70 p-1">
                      <button
                        onClick={() => {
                          const ph = PHOTO_LIBRARY.find((p) => p.id === currentPost.photoId)!;
                          updateCurrentCustom({
                            photoId: ph.id,
                            focalX: ph.defaultFocalX,
                            focalY: ph.defaultFocalY,
                          });
                        }}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                          currentCustom.photoId === currentPost.photoId
                            ? 'bg-white text-[#6B2FF5] shadow-sm'
                            : 'text-[#64607D]'
                        }`}
                      >
                        Slide 1
                      </button>
                      <button
                        onClick={() => {
                          const ph = PHOTO_LIBRARY.find((p) => p.id === currentPost.bonusPhotoId)!;
                          updateCurrentCustom({
                            photoId: ph.id,
                            focalX: ph.defaultFocalX,
                            focalY: ph.defaultFocalY,
                          });
                        }}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                          currentCustom.photoId === currentPost.bonusPhotoId
                            ? 'bg-white text-[#6B2FF5] shadow-sm'
                            : 'text-[#64607D]'
                        }`}
                      >
                        Slide 2
                      </button>
                    </div>
                  )}

                  <button
                    onClick={() => setShowShareBar((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      showShareBar
                        ? 'border-[#6B2FF5] bg-[#6B2FF5] text-white'
                        : 'border-[#6B2FF5]/30 bg-[#ECE9F8]/70 text-[#6B2FF5] hover:bg-[#ECE9F8]'
                    }`}
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    Share
                  </button>

                  <div className="flex rounded-xl bg-[#F6F5FB] p-1">
                    <button
                      onClick={() => setStudioView('single')}
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                        studioView === 'single'
                          ? 'bg-white text-[#17152B] shadow-sm'
                          : 'text-[#64607D]'
                      }`}
                    >
                      <Layers className="h-3.5 w-3.5" />
                      Studio
                    </button>
                    <button
                      onClick={() => setStudioView('all-sizes')}
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                        studioView === 'all-sizes'
                          ? 'bg-white text-[#17152B] shadow-sm'
                          : 'text-[#64607D]'
                      }`}
                    >
                      <Grid className="h-3.5 w-3.5" />
                      All 5 Sizes
                    </button>
                  </div>
                </div>
              </div>

              {/* Minimal Individual Post & Optimized Variation Share URLs */}
              {showShareBar && (
                <div className="mb-4 space-y-2.5 rounded-2xl border border-[#6B2FF5]/20 bg-[#ECE9F8]/55 px-3.5 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                      <Link2 className="h-4 w-4 shrink-0 text-[#6B2FF5]" />
                      <code className="truncate rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-[#17152B] ring-1 ring-[#17152B]/10">
                        {getPostShareUrl(currentPost.id)}
                      </code>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        onClick={() =>
                          handleCopy(getPostShareUrl(currentPost.id), `share_bar_${currentPost.id}`)
                        }
                        className="inline-flex items-center gap-1 rounded-xl bg-[#17152B] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#2a254d]"
                      >
                        {copiedKey === `share_bar_${currentPost.id}` ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy Approval URL
                          </>
                        )}
                      </button>
                      <a
                        href={`/p/${currentPost.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-[11px] font-bold text-[#6B2FF5] ring-1 ring-[#6B2FF5]/25 transition hover:bg-[#6B2FF5] hover:text-white"
                      >
                        Open
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(
                          `${currentCustom.headline} — Infinio × GITEX Global 2026 (Review & Approve)\n${getPostShareUrl(currentPost.id)}`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-emerald-700"
                      >
                        WhatsApp
                      </a>
                    </div>
                  </div>

                  {/* Per-Platform Optimized URL Generator Pills */}
                  <div className="flex flex-wrap items-center gap-1.5 border-t border-[#6B2FF5]/15 pt-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#64607D]">
                      Copy Optimized URL:
                    </span>
                    {(
                      [
                        { slug: 'li', label: 'LinkedIn (/li)' },
                        { slug: 'ig', label: 'Instagram (/ig)' },
                        { slug: 'fb', label: 'Facebook (/fb)' },
                        { slug: 'x', label: 'X / Twitter (/x)' },
                        { slug: 'story', label: 'Story 9:16 (/story)' },
                      ] as const
                    ).map((v) => {
                      const k = `var_${currentPost.id}_${v.slug}`;
                      return (
                        <button
                          key={v.slug}
                          onClick={() =>
                            handleCopy(getPostShareUrl(currentPost.id, v.slug), k)
                          }
                          title={`Copy ${getPostShareUrl(currentPost.id, v.slug)}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#17152B] ring-1 ring-[#17152B]/10 transition hover:border-[#6B2FF5] hover:bg-[#6B2FF5] hover:text-white"
                        >
                          {copiedKey === k ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-500" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3 text-[#6B2FF5]" />
                              {v.label}
                            </>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {studioView === 'single' ? (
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

                  <div className="flex min-h-[390px] items-center justify-center rounded-2xl border border-[#17152B]/8 bg-[radial-gradient(#dad6ec_1px,transparent_1px)] [background-size:18px_18px] p-5">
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
                        onClick={handleDownloadPostPack}
                        disabled={exportState.active}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#6B2FF5]/30 bg-[#ECE9F8]/70 px-3.5 py-2.5 text-xs font-bold text-[#6B2FF5] transition hover:bg-[#ECE9F8]"
                      >
                        <FolderArchive className="h-4 w-4" />
                        Download All 5 Sizes + Copy (ZIP)
                      </button>
                      <button
                        onClick={handleDownloadSingle}
                        disabled={exportState.active}
                        className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-[#6B2FF5]/25 transition hover:opacity-95 infinio-gradient-bg"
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
                            {fmt.width}×{fmt.height}px ({fmt.ratioLabel})
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              const slug = formatToVariantSlug(fmt.id);
                              handleCopy(
                                getPostShareUrl(currentPost.id, slug),
                                `grid_url_${currentPost.id}_${slug}`
                              );
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#17152B] shadow-sm ring-1 ring-[#17152B]/10 transition hover:bg-[#ECE9F8] hover:text-[#6B2FF5]"
                          >
                            {copiedKey ===
                            `grid_url_${currentPost.id}_${formatToVariantSlug(fmt.id)}` ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Link2 className="h-3.5 w-3.5 text-[#6B2FF5]" />
                            )}
                            URL
                          </button>
                          <button
                            onClick={() => {
                              const { format: _f, ...rest } = posterOptions;
                              downloadSinglePoster(currentPost, fmt, rest);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#6B2FF5] shadow-sm ring-1 ring-[#6B2FF5]/20 transition hover:bg-[#6B2FF5] hover:text-white"
                          >
                            <Download className="h-3.5 w-3.5" />
                            PNG
                          </button>
                        </div>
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
            </div>

            {/* CUSTOMIZE PANEL */}
            <div className="rounded-3xl border border-[#17152B]/8 bg-white p-5 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#6B2FF5]" />
                  <h3 className="text-sm font-bold text-[#17152B]">Fine-Tune Poster</h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowShareBar((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      showShareBar
                        ? 'border-[#6B2FF5] bg-[#6B2FF5] text-white'
                        : 'border-[#6B2FF5]/30 bg-[#ECE9F8]/70 text-[#6B2FF5] hover:bg-[#ECE9F8]'
                    }`}
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    Share
                  </button>

                  <div className="flex rounded-xl bg-[#F6F5FB] p-1">
                    <button
                      onClick={() => setEditorTab('style')}
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-bold transition ${
                        editorTab === 'style' ? 'bg-white text-[#17152B] shadow-sm' : 'text-[#64607D]'
                      }`}
                    >
                      <Palette className="h-3.5 w-3.5" />
                      PR Style
                    </button>
                    <button
                      onClick={() => setEditorTab('text')}
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-bold transition ${
                        editorTab === 'text' ? 'bg-white text-[#17152B] shadow-sm' : 'text-[#64607D]'
                      }`}
                    >
                      <Type className="h-3.5 w-3.5" />
                      Text
                    </button>
                    <button
                      onClick={() => setEditorTab('photo')}
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-bold transition ${
                        editorTab === 'photo' ? 'bg-white text-[#17152B] shadow-sm' : 'text-[#64607D]'
                      }`}
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                      All {PHOTO_LIBRARY.length} Photos
                    </button>
                  </div>
                  <button
                    onClick={resetCurrentPost}
                    title="Reset poster to default"
                    className="rounded-lg border border-[#17152B]/10 p-1.5 text-[#64607D] transition hover:border-[#6B2FF5]/40 hover:text-[#6B2FF5]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {editorTab === 'style' && (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {THEME_OPTIONS.map((t) => {
                      const active = currentCustom.theme === t.id;
                      return (
                        <button
                          key={t.id}
                          onClick={() => updateCurrentCustom({ theme: t.id })}
                          className={`rounded-2xl border p-3 text-left transition ${
                            active
                              ? 'border-[#6B2FF5] bg-[#ECE9F8]/65 ring-2 ring-[#6B2FF5]/15'
                              : 'border-[#17152B]/8 bg-[#FAF9FE] hover:border-[#6B2FF5]/35'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#17152B]">{t.name}</span>
                            {active && <Check className="h-3.5 w-3.5 text-[#6B2FF5]" />}
                          </div>
                          <p className="mt-1 text-[10px] leading-snug text-[#64607D]">{t.desc}</p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FAF9FE] px-3.5 py-2.5">
                      <div>
                        <span className="text-xs font-bold text-[#17152B]">Collage Layout</span>
                        <p className="text-[10px] text-[#64607D]">
                          Single photo or 2 / 3 / 4-photo grid
                        </p>
                      </div>
                      <div className="flex rounded-xl bg-white p-1 ring-1 ring-[#17152B]/10">
                        {(
                          [
                            { id: 'single', label: '1P' },
                            { id: 'collage-2', label: '2P' },
                            { id: 'collage-3', label: '3P' },
                            { id: 'collage-4', label: '4P' },
                          ] as { id: CollageLayout; label: string }[]
                        ).map((l) => {
                          const active = (currentCustom.collageLayout || 'single') === l.id;
                          return (
                            <button
                              key={l.id}
                              onClick={() => {
                                const curIds = [...(currentCustom.collagePhotoIds || [currentCustom.photoId])];
                                const fallbacks = ['p01', 'v04', 'v10', 'v42'];
                                while (curIds.length < 4) curIds.push(fallbacks[curIds.length % 4]);
                                updateCurrentCustom({
                                  collageLayout: l.id,
                                  collagePhotoIds: curIds,
                                });
                              }}
                              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                                active
                                  ? 'bg-[#6B2FF5] text-white shadow-sm'
                                  : 'text-[#64607D] hover:text-[#17152B]'
                              }`}
                            >
                              {l.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FAF9FE] px-3.5 py-2.5">
                      <div>
                        <span className="text-xs font-bold text-[#17152B]">Photo Framing</span>
                        <p className="text-[10px] text-[#64607D]">
                          Smart Fit prevents cutoffs
                        </p>
                      </div>
                      <div className="flex rounded-xl bg-white p-1 ring-1 ring-[#17152B]/10">
                        {(
                          [
                            { id: 'smart', label: 'Smart' },
                            { id: 'contain', label: 'Full' },
                            { id: 'cover', label: 'Fill' },
                          ] as { id: FitMode; label: string }[]
                        ).map((m) => {
                          const active = (currentCustom.fitMode || 'smart') === m.id;
                          return (
                            <button
                              key={m.id}
                              onClick={() => updateCurrentCustom({ fitMode: m.id })}
                              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                                active
                                  ? 'bg-[#6B2FF5] text-white shadow-sm'
                                  : 'text-[#64607D] hover:text-[#17152B]'
                              }`}
                            >
                              {m.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {editorTab === 'text' && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="text-xs font-semibold text-[#64607D] sm:col-span-2">
                    Short PR Headline (3–6 words for clean PR impact)
                    <input
                      type="text"
                      value={currentCustom.headline}
                      onChange={(e) => updateCurrentCustom({ headline: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#17152B]/12 bg-[#FAF9FE] px-3 py-2 text-xs font-bold text-[#17152B] focus:border-[#6B2FF5] focus:bg-white focus:outline-none"
                    />
                  </label>

                  <div className="flex items-end gap-3 sm:col-span-2">
                    <label className="flex-1 text-xs font-semibold text-[#64607D]">
                      Optional 1-Line Subtitle
                      <input
                        type="text"
                        value={currentCustom.subtitle}
                        onChange={(e) => updateCurrentCustom({ subtitle: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-[#17152B]/12 bg-[#FAF9FE] px-3 py-2 text-xs text-[#17152B] focus:border-[#6B2FF5] focus:bg-white focus:outline-none"
                      />
                    </label>
                    <label className="mb-2 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#17152B]">
                      <input
                        type="checkbox"
                        checked={currentCustom.showSubtitle}
                        onChange={(e) => updateCurrentCustom({ showSubtitle: e.target.checked })}
                        className="h-4 w-4 accent-[#6B2FF5]"
                      />
                      Show
                    </label>
                  </div>

                  <label className="text-xs font-semibold text-[#64607D]">
                    Event Tag (Top Right)
                    <input
                      type="text"
                      value={currentCustom.eventTag}
                      onChange={(e) => updateCurrentCustom({ eventTag: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#17152B]/12 bg-[#FAF9FE] px-3 py-2 text-xs font-semibold text-[#17152B] focus:border-[#6B2FF5] focus:bg-white focus:outline-none"
                    />
                  </label>

                  <label className="text-xs font-semibold text-[#64607D]">
                    Website / Contact Footer
                    <input
                      type="text"
                      value={currentCustom.website}
                      onChange={(e) => updateCurrentCustom({ website: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#17152B]/12 bg-[#FAF9FE] px-3 py-2 text-xs font-semibold text-[#17152B] focus:border-[#6B2FF5] focus:bg-white focus:outline-none"
                    />
                  </label>
                </div>
              )}

              {editorTab === 'photo' && (
                <div className="space-y-3">
                  {currentCustom.collageLayout && currentCustom.collageLayout !== 'single' && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#ECE9F8]/60 px-3 py-2">
                      <span className="text-xs font-bold text-[#17152B]">
                        Editing Collage Tile:
                      </span>
                      <div className="flex gap-1.5">
                        {Array.from({
                          length:
                            currentCustom.collageLayout === 'collage-2'
                              ? 2
                              : currentCustom.collageLayout === 'collage-3'
                              ? 3
                              : 4,
                        }).map((_, idx) => (
                          <button
                            key={idx}
                            onClick={() => setActiveCollageSlot(idx)}
                            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                              activeCollageSlot === idx
                                ? 'bg-[#6B2FF5] text-white'
                                : 'bg-white text-[#17152B]'
                            }`}
                          >
                            Tile {idx + 1}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid max-h-[210px] grid-cols-6 gap-2 overflow-y-auto pr-1 sm:grid-cols-8">
                    {PHOTO_LIBRARY.map((photo) => {
                      const isCollage =
                        currentCustom.collageLayout && currentCustom.collageLayout !== 'single';
                      const active = isCollage
                        ? (currentCustom.collagePhotoIds || [])[activeCollageSlot] === photo.id
                        : currentCustom.photoId === photo.id;
                      return (
                        <button
                          key={photo.id}
                          onClick={() => {
                            if (isCollage) {
                              const nextIds = [...(currentCustom.collagePhotoIds || [currentCustom.photoId])];
                              while (nextIds.length <= activeCollageSlot) nextIds.push(photo.id);
                              nextIds[activeCollageSlot] = photo.id;
                              updateCurrentCustom({
                                collagePhotoIds: nextIds,
                                ...(activeCollageSlot === 0 ? { photoId: photo.id } : {}),
                              });
                            } else {
                              updateCurrentCustom({
                                photoId: photo.id,
                                focalX: photo.defaultFocalX,
                                focalY: photo.defaultFocalY,
                              });
                            }
                          }}
                          title={photo.label}
                          className={`relative aspect-square overflow-hidden rounded-xl border-2 transition ${
                            active
                              ? 'border-[#6B2FF5] ring-2 ring-[#6B2FF5]/25'
                              : 'border-transparent hover:border-[#6B2FF5]/40'
                          }`}
                        >
                          <img
                            src={photo.src}
                            alt={photo.label}
                            className="h-full w-full object-cover"
                          />
                          {active && (
                            <span className="absolute right-1 top-1 rounded-full bg-[#6B2FF5] p-0.5 text-white">
                              <Check className="h-2.5 w-2.5" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="grid grid-cols-2 gap-4 rounded-xl bg-[#FAF9FE] p-3">
                    <label className="text-xs font-semibold text-[#17152B]">
                      Horizontal Focus ({Math.round(currentCustom.focalX * 100)}%)
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.02}
                        value={currentCustom.focalX}
                        onChange={(e) =>
                          updateCurrentCustom({ focalX: parseFloat(e.target.value) })
                        }
                        className="mt-1 w-full accent-[#6B2FF5]"
                      />
                    </label>
                    <label className="text-xs font-semibold text-[#17152B]">
                      Vertical Focus ({Math.round(currentCustom.focalY * 100)}%)
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.02}
                        value={currentCustom.focalY}
                        onChange={(e) =>
                          updateCurrentCustom({ focalY: parseFloat(e.target.value) })
                        }
                        className="mt-1 w-full accent-[#6B2FF5]"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* RIGHT: COPY DECK */}
          <section className="flex flex-col gap-4 xl:col-span-5">
            <div className="flex items-center justify-between gap-3 rounded-3xl border border-[#17152B]/8 bg-white px-5 py-4 shadow-sm">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#6B2FF5]">
                  {currentPost.week === 0
                    ? `Unscheduled PR Repo • ${currentPost.dateDisplay} (Assign Date Later)`
                    : `${currentPost.weekday}, ${currentPost.dateDisplay}, 2026 • ${currentPost.slotTimeLabel}`}
                </div>
                <div className="mt-0.5 text-sm font-extrabold text-[#17152B]">
                  {currentPhoto.label}
                </div>
              </div>
              <button
                onClick={() => cycleStatus(currentPost.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide transition ${
                  currentCustom.status === 'posted'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : currentCustom.status === 'scheduled'
                    ? 'border-blue-200 bg-blue-50 text-blue-700'
                    : 'border-[#6B2FF5]/25 bg-[#ECE9F8] text-[#6B2FF5]'
                }`}
              >
                {currentCustom.status === 'posted' && <CheckCircle2 className="h-3.5 w-3.5" />}
                {currentCustom.status}
              </button>
            </div>

            <div className="flex flex-1 flex-col rounded-3xl border border-[#17152B]/8 bg-white p-5 shadow-sm">
              <div className="mb-3.5 flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#17152B]">PR Caption & Hashtags</h3>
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
                        setSelectedFormatId(meta.recommendedFormat);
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

              <textarea
                rows={10}
                value={activeCaption}
                onChange={(e) =>
                  updateCurrentCustom({
                    captionOverrides: {
                      ...(currentCustom.captionOverrides || {}),
                      [selectedPlatform]: e.target.value,
                    },
                  })
                }
                className="w-full flex-1 resize-none rounded-2xl border border-[#17152B]/10 bg-[#FAF9FE] p-3.5 text-[13px] leading-relaxed text-[#17152B] focus:border-[#6B2FF5] focus:bg-white focus:outline-none"
              />

              <div className="mt-3.5">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#64607D]">
                    Hashtags
                  </span>
                  <button
                    onClick={() =>
                      handleCopy(
                        platformData.hashtags.join(' '),
                        `tags_${currentPost.id}_${selectedPlatform}`
                      )
                    }
                    className="text-[11px] font-bold text-[#6B2FF5] hover:underline"
                  >
                    {copiedKey === `tags_${currentPost.id}_${selectedPlatform}`
                      ? 'Copied!'
                      : 'Copy Hashtags'}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {platformData.hashtags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg bg-[#ECE9F8] px-2.5 py-1 text-[11px] font-semibold text-[#6B2FF5]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() =>
                  handleCopy(
                    `${activeCaption}\n\n${platformData.hashtags.join(' ')}`,
                    `full_${currentPost.id}_${selectedPlatform}`
                  )
                }
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#17152B] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#262244]"
              >
                {copiedKey === `full_${currentPost.id}_${selectedPlatform}` ? (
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

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#17152B]/8 bg-white px-5 py-3.5 shadow-sm">
              <div>
                <div className="text-xs font-bold text-[#17152B]">{BRAND_INFO.name}</div>
                <div className="text-[11px] text-[#64607D]">
                  {BRAND_INFO.website} • {BRAND_INFO.email} • {BRAND_INFO.phone}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {['#165DFF', '#6B2FF5', '#E927B9', '#17152B'].map((hex) => (
                  <span
                    key={hex}
                    title={hex}
                    className="h-5 w-5 rounded-full ring-2 ring-white shadow-sm"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
