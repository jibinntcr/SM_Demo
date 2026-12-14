import JSZip from 'jszip';
import { POSTER_FORMATS, PosterFormat, PosterTheme, ScheduledPost } from '../data/campaignData';
import { CollageLayout, FitMode, PosterRenderOptions, renderPosterToCanvas } from './posterRenderer';

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function renderPosterBlob(opts: PosterRenderOptions): Promise<Blob> {
  const offscreen = document.createElement('canvas');
  await renderPosterToCanvas(offscreen, opts);
  return new Promise<Blob>((resolve, reject) => {
    offscreen.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to export poster PNG'));
      },
      'image/png',
      1.0
    );
  });
}

export async function downloadSinglePoster(
  post: ScheduledPost,
  format: PosterFormat,
  opts: Omit<PosterRenderOptions, 'format'>
) {
  const blob = await renderPosterBlob({ ...opts, format });
  const filename = `Infinio_GITEX2026_${post.dateISO}_${post.slot}_${format.id}_${format.width}x${format.height}.png`;
  triggerBlobDownload(blob, filename);
}

export async function downloadPostPackZip(
  post: ScheduledPost,
  baseOpts: Omit<PosterRenderOptions, 'format'>,
  onProgress?: (pct: number) => void
) {
  const zip = new JSZip();
  const folderName = `Infinio_GITEX2026_Day${String(post.dayNumber).padStart(2, '0')}_${post.dateISO}_${post.slot}`;
  const folder = zip.folder(folderName)!;

  for (let i = 0; i < POSTER_FORMATS.length; i++) {
    const fmt = POSTER_FORMATS[i];
    const blob = await renderPosterBlob({ ...baseOpts, format: fmt });
    folder.file(
      `${post.dateISO}_${post.slot}_${fmt.id}_${fmt.width}x${fmt.height}.png`,
      blob
    );
    onProgress?.(Math.round(((i + 1) / POSTER_FORMATS.length) * 85));
  }

  const captionsTxt = [
    `INFINIO TECHNOLOGY SOLUTIONS — GITEX GLOBAL 2026 PR CAMPAIGN`,
    `Week ${post.week} • Day ${post.dayNumber} (${post.weekday}, ${post.dateDisplay}, 2026) — ${post.slot} Post (${post.slotTimeLabel})`,
    `Pillar: ${post.pillar}`,
    `Poster Headline: ${baseOpts.headline}`,
    `================================================================`,
    ``,
    `--- LINKEDIN (${post.platforms.linkedin.bestTime}) ---`,
    post.platforms.linkedin.caption,
    post.platforms.linkedin.hashtags.join(' '),
    ``,
    `--- INSTAGRAM (${post.platforms.instagram.bestTime}) ---`,
    post.platforms.instagram.caption,
    post.platforms.instagram.hashtags.join(' '),
    ``,
    `--- FACEBOOK (${post.platforms.facebook.bestTime}) ---`,
    post.platforms.facebook.caption,
    post.platforms.facebook.hashtags.join(' '),
    ``,
    `--- X / TWITTER (${post.platforms.twitter.bestTime}) ---`,
    post.platforms.twitter.caption,
    post.platforms.twitter.hashtags.join(' '),
  ].join('\n');

  folder.file(`Captions_${post.dateISO}_${post.slot}.txt`, captionsTxt);

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  onProgress?.(100);
  triggerBlobDownload(zipBlob, `${folderName}_5Sizes.zip`);
}

export async function downloadWeekPackZip(
  posts: ScheduledPost[],
  weekLabel: string,
  getConfig: (post: ScheduledPost) => {
    photoSrc: string;
    focalX: number;
    focalY: number;
    theme: PosterTheme;
    fitMode?: FitMode;
    collageLayout?: CollageLayout;
    collagePhotos?: { src: string; focalX?: number; focalY?: number }[];
    headline: string;
    subtitle: string;
    showSubtitle: boolean;
    eventTag: string;
    website: string;
  },
  selectedFormatOnly?: PosterFormat,
  onProgress?: (pct: number, label: string) => void
) {
  const zip = new JSZip();
  const formats = selectedFormatOnly ? [selectedFormatOnly] : POSTER_FORMATS;
  const total = posts.length * formats.length;
  let done = 0;

  for (const post of posts) {
    const cfg = getConfig(post);
    const folder = zip.folder(
      `Day-${String(post.dayNumber).padStart(2, '0')}_${post.dateISO}_${post.slot}`
    )!;
    for (const fmt of formats) {
      onProgress?.(
        Math.round((done / total) * 90),
        `Rendering ${post.dateDisplay} ${post.slot} (${fmt.shortLabel})...`
      );
      const blob = await renderPosterBlob({ ...cfg, format: fmt });
      folder.file(`${post.dateISO}_${post.slot}_${fmt.id}_${fmt.width}x${fmt.height}.png`, blob);
      done++;
    }
  }

  onProgress?.(95, 'Creating ZIP archive...');
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  onProgress?.(100, 'Ready!');
  triggerBlobDownload(zipBlob, `Infinio_GITEX2026_${weekLabel}.zip`);
}

export function downloadCalendarCSV(posts: ScheduledPost[]) {
  const headers = [
    'Week',
    'Day',
    'Date',
    'Weekday',
    'Slot',
    'Time',
    'Pillar',
    'Photo File',
    'Poster Headline',
    'Poster Subtitle',
    'LinkedIn Copy',
    'LinkedIn Hashtags',
    'Instagram Copy',
    'Instagram Hashtags',
    'Facebook Copy',
    'Facebook Hashtags',
    'X/Twitter Copy',
    'X/Twitter Hashtags',
  ];

  const esc = (v: string) => `"${(v || '').replace(/"/g, '""')}"`;

  const rows = posts.map((p) =>
    [
      `Week ${p.week}`,
      `Day ${p.dayNumber}`,
      p.dateISO,
      p.weekday,
      p.slot,
      p.slotTimeLabel,
      p.pillar,
      p.photoId,
      p.poster.headline,
      p.poster.subtitle,
      p.platforms.linkedin.caption,
      p.platforms.linkedin.hashtags.join(' '),
      p.platforms.instagram.caption,
      p.platforms.instagram.hashtags.join(' '),
      p.platforms.facebook.caption,
      p.platforms.facebook.hashtags.join(' '),
      p.platforms.twitter.caption,
      p.platforms.twitter.hashtags.join(' '),
    ]
      .map(esc)
      .join(',')
  );

  const csv = [headers.map(esc).join(','), ...rows].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  triggerBlobDownload(blob, 'Infinio_GITEX2026_2Week_PR_Calendar_28Posts.csv');
}
