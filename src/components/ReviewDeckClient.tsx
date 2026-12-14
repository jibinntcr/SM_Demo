'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Link2,
} from 'lucide-react';
import { ALL_POSTS, PHOTO_LIBRARY } from '@/data/campaignData';

export interface ReviewSummaryItem {
  postId: string;
  headline: string;
  photoId: string;
  approvalStatus: 'pending' | 'approved' | 'changes_requested';
  approvedBy?: string;
  commentsCount: number;
}

export function ReviewDeckClient({ items }: { items: ReviewSummaryItem[] }) {
  const [groupFilter, setGroupFilter] = useState<'all' | 'scheduled' | 'collages' | 'repo'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'changes_requested'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const byId = useMemo(() => new Map(items.map((i) => [i.postId, i])), [items]);

  const counts = useMemo(() => {
    let approved = 0;
    let changes = 0;
    let pending = 0;
    for (const p of ALL_POSTS) {
      const st = byId.get(p.id)?.approvalStatus || 'pending';
      if (st === 'approved') approved++;
      else if (st === 'changes_requested') changes++;
      else pending++;
    }
    return { approved, changes, pending };
  }, [byId]);

  const filtered = useMemo(() => {
    return ALL_POSTS.filter((p) => {
      if (groupFilter === 'scheduled' && p.week === 0) return false;
      if (groupFilter === 'collages' && !p.id.startsWith('collage-')) return false;
      if (groupFilter === 'repo' && !p.id.startsWith('repo-')) return false;

      const st = byId.get(p.id)?.approvalStatus || 'pending';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      return true;
    });
  }, [groupFilter, statusFilter, byId]);

  const copyShareUrl = async (postId: string) => {
    const url =
      typeof window !== 'undefined' ? `${window.location.origin}/p/${postId}` : `/p/${postId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(postId);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F5FB] text-[#17152B]">
      <div className="h-1 w-full infinio-gradient-bg" />

      <header className="sticky top-0 z-30 border-b border-[#17152B]/8 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 lg:px-8">
          <div className="flex items-center gap-3.5">
            <Link href="/">
              <img
                src="/brand/infinio-logo-dark.png"
                alt="Infinio Technology Solutions"
                className="h-7 w-auto object-contain"
              />
            </Link>
            <div className="hidden h-6 w-px bg-[#17152B]/12 sm:block" />
            <div>
              <h1 className="text-sm font-extrabold text-[#17152B]">
                GITEX Global 2026 — Client & Team Approval Deck
              </h1>
              <p className="text-[11px] text-[#64607D]">
                {counts.approved} Approved • {counts.changes} Changes Requested • {counts.pending} Pending Review
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#17152B]/10 bg-white px-3.5 py-2 text-xs font-semibold text-[#17152B] transition hover:border-[#6B2FF5]/40"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Studio
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-4 py-6 lg:px-8">
        {/* Filters */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#17152B]/8 bg-white p-3.5 shadow-sm">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: `All (${ALL_POSTS.length})` },
                { id: 'scheduled', label: 'Scheduled 2-Week (28)' },
                { id: 'collages', label: 'Collages (12)' },
                { id: 'repo', label: 'Single Repo (49)' },
              ] as const
            ).map((g) => (
              <button
                key={g.id}
                onClick={() => setGroupFilter(g.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  groupFilter === g.id
                    ? 'bg-[#17152B] text-white'
                    : 'bg-[#F6F5FB] text-[#64607D] hover:text-[#17152B]'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'All Statuses' },
                { id: 'pending', label: `Pending (${counts.pending})` },
                { id: 'approved', label: `Approved (${counts.approved})` },
                { id: 'changes_requested', label: `Edits (${counts.changes})` },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                onClick={() => setStatusFilter(s.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  statusFilter === s.id
                    ? 'bg-[#6B2FF5] text-white'
                    : 'bg-[#ECE9F8]/60 text-[#6B2FF5] hover:bg-[#ECE9F8]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((post) => {
            const meta = byId.get(post.id);
            const ph =
              PHOTO_LIBRARY.find((p) => p.id === (meta?.photoId || post.photoId)) ||
              PHOTO_LIBRARY[0];
            const st = meta?.approvalStatus || 'pending';
            const headline = meta?.headline || post.poster.headline;

            return (
              <div
                key={post.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#17152B]/10 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#17152B]/5">
                  <img
                    src={ph.src}
                    alt={headline}
                    className="h-full w-full object-cover"
                    style={{
                      objectPosition: `${ph.defaultFocalX * 100}% ${ph.defaultFocalY * 100}%`,
                    }}
                  />
                  <span className="absolute left-2.5 top-2.5 rounded-lg bg-[#17152B]/80 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
                    {post.week === 0
                      ? post.dateDisplay
                      : `Day ${String(post.dayNumber).padStart(2, '0')} • ${post.dateDisplay} ${post.slot}`}
                  </span>
                  <span
                    className={`absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      st === 'approved'
                        ? 'bg-emerald-600 text-white'
                        : st === 'changes_requested'
                        ? 'bg-amber-500 text-white'
                        : 'bg-white/90 text-[#6B2FF5]'
                    }`}
                  >
                    {st === 'approved' ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : st === 'changes_requested' ? (
                      <AlertCircle className="h-3 w-3" />
                    ) : (
                      <Clock className="h-3 w-3" />
                    )}
                    {st === 'approved'
                      ? 'Approved'
                      : st === 'changes_requested'
                      ? 'Edits'
                      : 'Pending'}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-3.5">
                  <div className="text-[11px] font-semibold text-[#6B2FF5]">{post.pillar}</div>
                  <h2 className="mt-0.5 truncate text-sm font-extrabold text-[#17152B]">
                    {headline}
                  </h2>

                  <div className="mt-2.5 flex items-center gap-1.5 rounded-xl bg-[#FAF9FE] px-2.5 py-1.5">
                    <Link2 className="h-3.5 w-3.5 shrink-0 text-[#6B2FF5]" />
                    <code className="truncate text-[11px] font-bold text-[#64607D]">
                      /p/{post.id}
                    </code>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <Link
                      href={`/p/${post.id}`}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#17152B] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#2a254d]"
                    >
                      Review & Approve
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                    <button
                      onClick={() => copyShareUrl(post.id)}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#ECE9F8] px-3 py-2 text-xs font-bold text-[#6B2FF5] transition hover:bg-[#6B2FF5] hover:text-white"
                    >
                      {copiedId === post.id ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
