import { PosterFormat, PosterTheme } from '../data/campaignData';

export type FitMode = 'smart' | 'contain' | 'cover';
export type CollageLayout = 'single' | 'collage-2' | 'collage-3' | 'collage-4';

export interface PosterRenderOptions {
  format: PosterFormat;
  theme: PosterTheme;
  fitMode?: FitMode;
  collageLayout?: CollageLayout;
  collagePhotos?: { src: string; focalX?: number; focalY?: number }[];
  photoSrc: string;
  focalX: number; // 0 to 1
  focalY: number; // 0 to 1
  headline: string;
  subtitle: string;
  showSubtitle: boolean;
  eventTag: string;
  website: string;
}

const imageCache = new Map<string, Promise<HTMLImageElement>>();

export function loadImage(src: string): Promise<HTMLImageElement> {
  if (!imageCache.has(src)) {
    const p = new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = (err) => {
        imageCache.delete(src);
        reject(err);
      };
      img.src = src;
    });
    imageCache.set(src, p);
  }
  return imageCache.get(src)!;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  focalX = 0.5,
  focalY = 0.5
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const imgRatio = iw / ih;
  const boxRatio = dw / dh;

  let sx = 0;
  let sy = 0;
  let sw = iw;
  let sh = ih;

  if (imgRatio > boxRatio) {
    sw = ih * boxRatio;
    sx = (iw - sw) * Math.max(0, Math.min(1, focalX));
  } else {
    sh = iw / boxRatio;
    sy = (ih - sh) * Math.max(0, Math.min(1, focalY));
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

/**
 * Draws a photo into a target box with ZERO awkward subject/text cutoffs.
 * - If fitMode === 'cover', always full-bleed cover.
 * - If fitMode === 'contain', always shows the full uncropped photo on an elegant blurred backdrop.
 * - If fitMode === 'smart' (default), uses cover when aspect ratios match reasonably (<= 1.48x),
 *   and automatically switches to an editorial blurred ambient backdrop + crisp framed full photo
 *   whenever a wide stage shot is placed in a tall Story/Portrait OR a tall portrait is placed
 *   in a widescreen banner.
 */
function drawSmartPhotoInBox(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  focalX: number,
  focalY: number,
  fitMode: FitMode = 'smart',
  opts?: {
    safeInsetTop?: number;
    safeInsetBottom?: number;
    safeInsetLeft?: number;
    safeInsetRight?: number;
    lightBackdrop?: boolean;
  }
): boolean {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const imgRatio = iw / ih;
  const boxRatio = dw / dh;
  const mismatch = Math.max(imgRatio / boxRatio, boxRatio / imgRatio);

  const shouldFrame =
    fitMode === 'contain' || (fitMode === 'smart' && mismatch > 1.48);

  if (!shouldFrame) {
    drawCoverImage(ctx, img, dx, dy, dw, dh, focalX, focalY);
    return false;
  }

  // 1. Ambient blurred & subtly darkened/softened backdrop from the same photo
  ctx.save();
  ctx.beginPath();
  ctx.rect(dx, dy, dw, dh);
  ctx.clip();

  ctx.filter = 'blur(34px) saturate(1.15)';
  const bleed = Math.round(Math.max(dw, dh) * 0.08);
  drawCoverImage(
    ctx,
    img,
    dx - bleed,
    dy - bleed,
    dw + bleed * 2,
    dh + bleed * 2,
    0.5,
    0.5
  );
  ctx.filter = 'none';

  ctx.fillStyle = opts?.lightBackdrop
    ? 'rgba(246, 245, 251, 0.52)'
    : 'rgba(11, 9, 24, 0.56)';
  ctx.fillRect(dx, dy, dw, dh);

  // 2. Compute crisp safe zone for the complete uncropped photo
  const padL = opts?.safeInsetLeft ?? Math.round(dw * 0.05);
  const padR = opts?.safeInsetRight ?? Math.round(dw * 0.05);
  const padT = opts?.safeInsetTop ?? Math.round(dh * 0.05);
  const padB = opts?.safeInsetBottom ?? Math.round(dh * 0.05);

  const availW = Math.max(80, dw - padL - padR);
  const availH = Math.max(80, dh - padT - padB);

  let fw = availW;
  let fh = fw / imgRatio;
  if (fh > availH) {
    fh = availH;
    fw = fh * imgRatio;
  }

  const fx = dx + padL + (availW - fw) / 2;
  const fy = dy + padT + (availH - fh) / 2;
  const r = Math.round(Math.min(fw, fh) * 0.032);

  // Floating shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
  ctx.shadowBlur = Math.round(Math.min(dw, dh) * 0.045);
  ctx.shadowOffsetY = Math.round(Math.min(dw, dh) * 0.014);
  drawRoundedRect(ctx, fx, fy, fw, fh, r);
  ctx.fillStyle = '#0D0B1D';
  ctx.fill();
  ctx.restore();

  // Crisp full uncropped photograph
  ctx.save();
  drawRoundedRect(ctx, fx, fy, fw, fh, r);
  ctx.clip();
  ctx.drawImage(img, 0, 0, iw, ih, fx, fy, fw, fh);
  ctx.restore();

  // Delicate hairline glass border around framed photo
  ctx.save();
  drawRoundedRect(ctx, fx, fy, fw, fh, r);
  ctx.strokeStyle = opts?.lightBackdrop
    ? 'rgba(23, 21, 43, 0.14)'
    : 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = Math.max(1.5, Math.min(dw, dh) * 0.0018);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
  return true;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 2
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        const rest = [word, ...words.slice(i + 1)].join(' ');
        let last = rest;
        while (last.length > 3 && ctx.measureText(last).width > maxWidth) {
          last = last.slice(0, -2).trimEnd() + '…';
        }
        lines.push(last);
        return lines;
      }
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function createBrandGradient(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number
) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, '#165DFF');
  g.addColorStop(0.52, '#6B2FF5');
  g.addColorStop(1, '#E927B9');
  return g;
}

function drawLogoLockup(
  ctx: CanvasRenderingContext2D,
  symbolImg: HTMLImageElement,
  x: number,
  y: number,
  targetHeight: number,
  wordmarkColor: string
) {
  const symSize = targetHeight;
  ctx.drawImage(symbolImg, x, y, symSize, symSize);

  const gap = Math.round(targetHeight * 0.26);
  const fontSize = Math.round(targetHeight * 0.66);
  ctx.save();
  ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = wordmarkColor;
  ctx.textBaseline = 'middle';
  const letters = ['I', 'N', 'F', 'I', 'N', 'I', 'O'];
  const tracking = Math.round(fontSize * 0.14);
  let cx = x + symSize + gap;
  const cy = y + targetHeight / 2 + Math.round(targetHeight * 0.03);
  for (const ch of letters) {
    ctx.fillText(ch, cx, cy);
    cx += ctx.measureText(ch).width + tracking;
  }
  ctx.restore();
  return cx - x - tracking;
}

export async function renderPosterToCanvas(
  canvas: HTMLCanvasElement,
  opts: PosterRenderOptions
): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const { width: W, height: H } = opts.format;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const isLandscape = W / H > 1.35;
  const isStory = H / W > 1.5;

  const [photoImg, symbolImg] = await Promise.all([
    loadImage(opts.photoSrc),
    loadImage('/brand/infinio-symbol.png'),
  ]);

  if (
    opts.collageLayout &&
    opts.collageLayout !== 'single' &&
    opts.collagePhotos &&
    opts.collagePhotos.length >= 2
  ) {
    const needed =
      opts.collageLayout === 'collage-2'
        ? 2
        : opts.collageLayout === 'collage-3'
        ? 3
        : 4;
    const sources = opts.collagePhotos.slice(0, needed);
    const loadedImgs = await Promise.all(sources.map((s) => loadImage(s.src)));
    renderCollagePoster(
      ctx,
      W,
      H,
      isLandscape,
      isStory,
      loadedImgs,
      sources,
      symbolImg,
      opts
    );
    return;
  }

  switch (opts.theme) {
    case 'gallery-white':
      renderGalleryWhite(ctx, W, H, isLandscape, isStory, photoImg, symbolImg, opts);
      break;
    case 'editorial-split':
      renderEditorialSplit(ctx, W, H, isLandscape, isStory, photoImg, symbolImg, opts);
      break;
    case 'luminous-pr':
      renderLuminousPR(ctx, W, H, isLandscape, isStory, photoImg, symbolImg, opts);
      break;
    case 'press-minimal':
    default:
      renderPressMinimal(ctx, W, H, isLandscape, isStory, photoImg, symbolImg, opts);
      break;
  }
}

/* ============================================================================
 * 1. PRESS MINIMAL — Full-Bleed PR Photo (with Smart Auto-Frame for Mismatches)
 * ========================================================================== */
function renderPressMinimal(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  isLandscape: boolean,
  isStory: boolean,
  photoImg: HTMLImageElement,
  symbolImg: HTMLImageElement,
  opts: PosterRenderOptions
) {
  const padX = Math.round(W * (isLandscape ? 0.05 : 0.062));
  const padTop = Math.round(H * (isStory ? 0.075 : isLandscape ? 0.075 : 0.055));
  const padBot = Math.round(H * (isStory ? 0.075 : isLandscape ? 0.075 : 0.055));
  const logoH = Math.round(isLandscape ? H * 0.064 : W * 0.046);

  const iw = photoImg.naturalWidth || photoImg.width;
  const ih = photoImg.naturalHeight || photoImg.height;
  const isPhotoPortrait = ih > iw * 1.05;

  ctx.fillStyle = '#0D0B1D';
  ctx.fillRect(0, 0, W, H);

  // Smart safe zones so framed photos NEVER sit under the logo or headline
  const wasFramed = drawSmartPhotoInBox(
    ctx,
    photoImg,
    0,
    0,
    W,
    H,
    opts.focalX,
    opts.focalY,
    opts.fitMode || 'smart',
    isLandscape && isPhotoPortrait
      ? {
          safeInsetLeft: Math.round(W * 0.5),
          safeInsetRight: padX,
          safeInsetTop: padTop + logoH + Math.round(H * 0.03),
          safeInsetBottom: padBot,
        }
      : {
          safeInsetLeft: padX,
          safeInsetRight: padX,
          safeInsetTop: padTop + logoH + Math.round(H * 0.04),
          safeInsetBottom: Math.round(H * (isLandscape ? 0.34 : 0.27)),
        }
  );

  // Scrims (lighter when already framed on ambient backdrop)
  if (!wasFramed) {
    const topScrim = ctx.createLinearGradient(0, 0, 0, H * 0.22);
    topScrim.addColorStop(0, 'rgba(10, 8, 22, 0.68)');
    topScrim.addColorStop(1, 'rgba(10, 8, 22, 0)');
    ctx.fillStyle = topScrim;
    ctx.fillRect(0, 0, W, H * 0.22);

    const scrimStart = isLandscape ? H * 0.42 : isStory ? H * 0.56 : H * 0.5;
    const botScrim = ctx.createLinearGradient(0, scrimStart, 0, H);
    botScrim.addColorStop(0, 'rgba(10, 8, 22, 0)');
    botScrim.addColorStop(0.45, 'rgba(10, 8, 22, 0.55)');
    botScrim.addColorStop(1, 'rgba(10, 8, 22, 0.90)');
    ctx.fillStyle = botScrim;
    ctx.fillRect(0, scrimStart, W, H - scrimStart);
  }

  // Top-left: INFINIO logo
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 14;
  drawLogoLockup(ctx, symbolImg, padX, padTop, logoH, '#FFFFFF');
  ctx.restore();

  // Top-right: Event tag
  const tagSize = Math.round(isLandscape ? H * 0.023 : W * 0.02);
  ctx.save();
  ctx.font = `600 ${tagSize}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 10;
  ctx.textBaseline = 'middle';
  const tagText = opts.eventTag.toUpperCase();
  ctx.fillText(tagText, W - padX - ctx.measureText(tagText).width, padTop + logoH / 2);
  ctx.restore();

  // Typography placement (left column if landscape + framed portrait; bottom otherwise)
  const useLeftCol = isLandscape && wasFramed && isPhotoPortrait;
  const maxTextW = useLeftCol
    ? Math.round(W * 0.42)
    : isLandscape
    ? Math.round(W * 0.68)
    : W - padX * 2;
  const headlineSize = Math.round(
    useLeftCol ? H * 0.068 : isLandscape ? H * 0.07 : isStory ? W * 0.066 : W * 0.058
  );
  const subSize = Math.round(isLandscape ? H * 0.028 : W * 0.025);
  const webSize = Math.round(isLandscape ? H * 0.024 : W * 0.022);

  ctx.font = `700 ${headlineSize}px "Space Grotesk", "Plus Jakarta Sans", sans-serif`;
  const lines = wrapText(ctx, opts.headline, maxTextW, useLeftCol ? 3 : 2);
  const lineH = Math.round(headlineSize * 1.1);
  const hasSub = opts.showSubtitle && opts.subtitle.trim().length > 0;
  const barH = Math.max(4, Math.round(H * 0.0045));
  const barW = Math.round(W * 0.065);

  const blockH =
    barH +
    Math.round(headlineSize * 0.35) +
    lines.length * lineH +
    (hasSub ? Math.round(subSize * 1.6) : 0) +
    Math.round(webSize * 1.9);

  let curY = useLeftCol
    ? Math.round((H - blockH) * 0.54)
    : H - padBot - blockH;

  drawRoundedRect(ctx, padX, curY, barW, barH, barH / 2);
  ctx.fillStyle = createBrandGradient(ctx, padX, curY, padX + barW, curY);
  ctx.fill();
  curY += barH + Math.round(headlineSize * 0.32);

  ctx.save();
  ctx.font = `700 ${headlineSize}px "Space Grotesk", "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'top';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
  ctx.shadowBlur = 12;
  for (const line of lines) {
    ctx.fillText(line, padX, curY);
    curY += lineH;
  }
  ctx.restore();

  if (hasSub) {
    curY += Math.round(subSize * 0.42);
    ctx.font = `500 ${subSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = 'rgba(242, 240, 252, 0.85)';
    ctx.textBaseline = 'top';
    const subLines = wrapText(ctx, opts.subtitle, maxTextW, useLeftCol ? 2 : 1);
    for (const s of subLines) {
      ctx.fillText(s, padX, curY);
      curY += Math.round(subSize * 1.4);
    }
  }

  const footerY = H - padBot;
  ctx.textBaseline = 'bottom';
  ctx.font = `600 ${webSize}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fillText(opts.website, padX, footerY);

  if (!useLeftCol) {
    const micro = 'INFINIO TECHNOLOGY SOLUTIONS';
    ctx.font = `600 ${Math.round(webSize * 0.8)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.fillText(micro, W - padX - ctx.measureText(micro).width, footerY);
  }

  const edgeH = Math.max(5, Math.round(H * 0.0055));
  ctx.fillStyle = createBrandGradient(ctx, 0, H - edgeH, W, H - edgeH);
  ctx.fillRect(0, H - edgeH, W, edgeH);
}

/* ============================================================================
 * 2. GALLERY WHITE — Fine-Art White Magazine Frame (Zero text over photo!)
 * ========================================================================== */
function renderGalleryWhite(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  isLandscape: boolean,
  isStory: boolean,
  photoImg: HTMLImageElement,
  symbolImg: HTMLImageElement,
  opts: PosterRenderOptions
) {
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  const topStrip = Math.max(5, Math.round(H * 0.0055));
  ctx.fillStyle = createBrandGradient(ctx, 0, 0, W, 0);
  ctx.fillRect(0, 0, W, topStrip);

  const padX = Math.round(W * (isLandscape ? 0.042 : 0.055));
  const padY = Math.round(H * (isStory ? 0.06 : isLandscape ? 0.068 : 0.048));

  if (isLandscape) {
    const leftW = Math.round(W * 0.39);
    const photoX = padX + leftW + Math.round(W * 0.035);
    const photoW = W - photoX - padX;
    const photoY = padY;
    const photoH = H - padY * 2;
    const r = Math.round(H * 0.028);

    ctx.save();
    drawRoundedRect(ctx, photoX, photoY, photoW, photoH, r);
    ctx.clip();
    drawSmartPhotoInBox(
      ctx,
      photoImg,
      photoX,
      photoY,
      photoW,
      photoH,
      opts.focalX,
      opts.focalY,
      opts.fitMode || 'smart',
      { lightBackdrop: true }
    );
    ctx.restore();

    ctx.save();
    drawRoundedRect(ctx, photoX, photoY, photoW, photoH, r);
    ctx.strokeStyle = 'rgba(23, 21, 43, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    const logoH = Math.round(H * 0.064);
    drawLogoLockup(ctx, symbolImg, padX, padY, logoH, '#17152B');

    const tagSize = Math.round(H * 0.022);
    const headlineSize = Math.round(H * 0.066);
    const subSize = Math.round(H * 0.027);
    const webSize = Math.round(H * 0.024);

    ctx.font = `700 ${headlineSize}px "Space Grotesk", "Plus Jakarta Sans", sans-serif`;
    const lines = wrapText(ctx, opts.headline, leftW, 3);
    const lineH = Math.round(headlineSize * 1.1);
    const hasSub = opts.showSubtitle && opts.subtitle.trim().length > 0;

    let curY = Math.round(H * 0.34);

    ctx.font = `700 ${tagSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = '#6B2FF5';
    ctx.textBaseline = 'top';
    ctx.fillText(opts.eventTag.toUpperCase(), padX, curY);
    curY += tagSize + Math.round(H * 0.026);

    ctx.font = `700 ${headlineSize}px "Space Grotesk", "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = '#17152B';
    for (const line of lines) {
      ctx.fillText(line, padX, curY);
      curY += lineH;
    }

    if (hasSub) {
      curY += Math.round(H * 0.024);
      ctx.font = `400 ${subSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = '#5F5B78';
      const subLines = wrapText(ctx, opts.subtitle, leftW, 2);
      for (const s of subLines) {
        ctx.fillText(s, padX, curY);
        curY += Math.round(subSize * 1.4);
      }
    }

    const footY = H - padY;
    ctx.fillStyle = createBrandGradient(ctx, padX, footY - webSize, padX + 44, footY - webSize);
    drawRoundedRect(ctx, padX, footY - webSize * 1.9, 44, 4, 2);
    ctx.fill();

    ctx.font = `700 ${webSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = '#17152B';
    ctx.textBaseline = 'bottom';
    ctx.fillText(opts.website, padX, footY);
  } else {
    const logoH = Math.round(W * 0.044);
    drawLogoLockup(ctx, symbolImg, padX, padY, logoH, '#17152B');

    const tagSize = Math.round(W * 0.019);
    ctx.font = `700 ${tagSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = '#6B2FF5';
    ctx.textBaseline = 'middle';
    const tagText = opts.eventTag.toUpperCase();
    ctx.fillText(tagText, W - padX - ctx.measureText(tagText).width, padY + logoH / 2);

    const photoY = padY + logoH + Math.round(H * 0.028);
    const photoW = W - padX * 2;
    const photoH = Math.round(H * (isStory ? 0.60 : H > W ? 0.64 : 0.62));
    const r = Math.round(W * 0.024);

    ctx.save();
    drawRoundedRect(ctx, padX, photoY, photoW, photoH, r);
    ctx.clip();
    drawSmartPhotoInBox(
      ctx,
      photoImg,
      padX,
      photoY,
      photoW,
      photoH,
      opts.focalX,
      opts.focalY,
      opts.fitMode || 'smart',
      { lightBackdrop: true }
    );
    ctx.restore();

    let curY = photoY + photoH + Math.round(H * 0.032);
    const headlineSize = Math.round(W * (isStory ? 0.058 : 0.05));
    const subSize = Math.round(W * (isStory ? 0.026 : 0.023));
    const webSize = Math.round(W * 0.022);

    ctx.font = `700 ${headlineSize}px "Space Grotesk", "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = '#17152B';
    ctx.textBaseline = 'top';
    const lines = wrapText(ctx, opts.headline, photoW, 2);
    for (const line of lines) {
      ctx.fillText(line, padX, curY);
      curY += Math.round(headlineSize * 1.12);
    }

    if (opts.showSubtitle && opts.subtitle.trim()) {
      curY += Math.round(H * 0.01);
      ctx.font = `400 ${subSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = '#5F5B78';
      const subLine = wrapText(ctx, opts.subtitle, photoW, 1)[0] || '';
      ctx.fillText(subLine, padX, curY);
    }

    const footY = H - padY;
    ctx.strokeStyle = 'rgba(23, 21, 43, 0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padX, footY - Math.round(webSize * 1.6));
    ctx.lineTo(W - padX, footY - Math.round(webSize * 1.6));
    ctx.stroke();

    ctx.font = `700 ${webSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = '#17152B';
    ctx.textBaseline = 'bottom';
    ctx.fillText(opts.website, padX, footY);

    const micro = 'INFINIO TECHNOLOGY SOLUTIONS';
    ctx.font = `600 ${Math.round(webSize * 0.78)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = '#7A7596';
    ctx.fillText(micro, W - padX - ctx.measureText(micro).width, footY);
  }
}

/* ============================================================================
 * 3. EDITORIAL SPLIT — Dark Obsidian Luxury Split
 * ========================================================================== */
function renderEditorialSplit(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  isLandscape: boolean,
  isStory: boolean,
  photoImg: HTMLImageElement,
  symbolImg: HTMLImageElement,
  opts: PosterRenderOptions
) {
  ctx.fillStyle = '#100E22';
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W * 0.15, H * 0.85, 0, W * 0.15, H * 0.85, W * 0.6);
  glow.addColorStop(0, 'rgba(107, 47, 245, 0.18)');
  glow.addColorStop(1, 'rgba(16, 14, 34, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  const padX = Math.round(W * (isLandscape ? 0.045 : 0.055));
  const padY = Math.round(H * (isStory ? 0.065 : isLandscape ? 0.07 : 0.052));

  if (isLandscape) {
    const splitX = Math.round(W * 0.43);
    const wasFramed = drawSmartPhotoInBox(
      ctx,
      photoImg,
      splitX,
      0,
      W - splitX,
      H,
      opts.focalX,
      opts.focalY,
      opts.fitMode || 'smart'
    );

    if (!wasFramed) {
      const blend = ctx.createLinearGradient(splitX, 0, splitX + Math.round(W * 0.06), 0);
      blend.addColorStop(0, '#100E22');
      blend.addColorStop(1, 'rgba(16, 14, 34, 0)');
      ctx.fillStyle = blend;
      ctx.fillRect(splitX, 0, Math.round(W * 0.06), H);
    }

    ctx.fillStyle = createBrandGradient(ctx, 0, 0, 0, H);
    ctx.fillRect(0, 0, Math.max(6, Math.round(W * 0.005)), H);

    const logoH = Math.round(H * 0.064);
    drawLogoLockup(ctx, symbolImg, padX, padY, logoH, '#FFFFFF');

    const textW = splitX - padX - Math.round(W * 0.025);
    const tagSize = Math.round(H * 0.022);
    const headlineSize = Math.round(H * 0.066);
    const subSize = Math.round(H * 0.027);
    const webSize = Math.round(H * 0.024);

    let curY = Math.round(H * 0.34);
    ctx.font = `700 ${tagSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = '#C7B8FF';
    ctx.textBaseline = 'top';
    ctx.fillText(opts.eventTag.toUpperCase(), padX, curY);
    curY += tagSize + Math.round(H * 0.026);

    ctx.font = `700 ${headlineSize}px "Space Grotesk", "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = '#FFFFFF';
    const lines = wrapText(ctx, opts.headline, textW, 3);
    for (const line of lines) {
      ctx.fillText(line, padX, curY);
      curY += Math.round(headlineSize * 1.12);
    }

    if (opts.showSubtitle && opts.subtitle.trim()) {
      curY += Math.round(H * 0.024);
      ctx.font = `400 ${subSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = 'rgba(232, 230, 245, 0.78)';
      const subLines = wrapText(ctx, opts.subtitle, textW, 2);
      for (const s of subLines) {
        ctx.fillText(s, padX, curY);
        curY += Math.round(subSize * 1.4);
      }
    }

    const footY = H - padY;
    ctx.font = `600 ${webSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textBaseline = 'bottom';
    ctx.fillText(opts.website, padX, footY);
  } else {
    const logoH = Math.round(W * 0.045);
    const photoH = Math.round(H * (isStory ? 0.65 : 0.67));
    const wasFramed = drawSmartPhotoInBox(
      ctx,
      photoImg,
      0,
      0,
      W,
      photoH,
      opts.focalX,
      opts.focalY,
      opts.fitMode || 'smart',
      {
        safeInsetTop: padY + logoH + Math.round(H * 0.03),
        safeInsetBottom: Math.round(H * 0.03),
        safeInsetLeft: padX,
        safeInsetRight: padX,
      }
    );

    if (!wasFramed) {
      const topG = ctx.createLinearGradient(0, 0, 0, H * 0.16);
      topG.addColorStop(0, 'rgba(16, 14, 34, 0.68)');
      topG.addColorStop(1, 'rgba(16, 14, 34, 0)');
      ctx.fillStyle = topG;
      ctx.fillRect(0, 0, W, H * 0.16);

      const seamG = ctx.createLinearGradient(0, photoH - Math.round(H * 0.08), 0, photoH);
      seamG.addColorStop(0, 'rgba(16, 14, 34, 0)');
      seamG.addColorStop(1, '#100E22');
      ctx.fillStyle = seamG;
      ctx.fillRect(0, photoH - Math.round(H * 0.08), W, Math.round(H * 0.08));
    }

    drawLogoLockup(ctx, symbolImg, padX, padY, logoH, '#FFFFFF');

    const tagSize = Math.round(W * 0.019);
    ctx.font = `600 ${tagSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.textBaseline = 'middle';
    const tagText = opts.eventTag.toUpperCase();
    ctx.fillText(tagText, W - padX - ctx.measureText(tagText).width, padY + logoH / 2);

    let curY = photoH + Math.round(H * 0.022);
    const barW = Math.round(W * 0.07);
    const barH = Math.max(4, Math.round(W * 0.004));
    drawRoundedRect(ctx, padX, curY, barW, barH, barH / 2);
    ctx.fillStyle = createBrandGradient(ctx, padX, curY, padX + barW, curY);
    ctx.fill();
    curY += barH + Math.round(H * 0.02);

    const headlineSize = Math.round(W * (isStory ? 0.06 : 0.052));
    const subSize = Math.round(W * (isStory ? 0.027 : 0.024));
    const webSize = Math.round(W * 0.022);

    ctx.font = `700 ${headlineSize}px "Space Grotesk", "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textBaseline = 'top';
    const lines = wrapText(ctx, opts.headline, W - padX * 2, 2);
    for (const line of lines) {
      ctx.fillText(line, padX, curY);
      curY += Math.round(headlineSize * 1.12);
    }

    if (opts.showSubtitle && opts.subtitle.trim()) {
      curY += Math.round(H * 0.012);
      ctx.font = `400 ${subSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = 'rgba(232, 230, 245, 0.78)';
      const subLine = wrapText(ctx, opts.subtitle, W - padX * 2, 1)[0] || '';
      ctx.fillText(subLine, padX, curY);
    }

    const footY = H - padY;
    ctx.font = `600 ${webSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.textBaseline = 'bottom';
    ctx.fillText(opts.website, padX, footY);

    const micro = 'INFINIO TECHNOLOGY SOLUTIONS';
    ctx.font = `600 ${Math.round(webSize * 0.78)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.fillText(micro, W - padX - ctx.measureText(micro).width, footY);
  }
}

/* ============================================================================
 * 4. LUMINOUS PR — Sleek Inset Border with Signature Infinio Gradient Hairline
 * ========================================================================== */
function renderLuminousPR(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  isLandscape: boolean,
  isStory: boolean,
  photoImg: HTMLImageElement,
  symbolImg: HTMLImageElement,
  opts: PosterRenderOptions
) {
  ctx.fillStyle = '#0B0917';
  ctx.fillRect(0, 0, W, H);

  const inset = Math.round(Math.min(W, H) * 0.028);
  const fw = W - inset * 2;
  const fh = H - inset * 2;
  const radius = Math.round(Math.min(W, H) * 0.028);

  const padX = inset + Math.round(W * (isLandscape ? 0.042 : 0.052));
  const padTop = inset + Math.round(H * (isStory ? 0.06 : 0.048));
  const padBot = inset + Math.round(H * (isStory ? 0.06 : 0.048));
  const logoH = Math.round(isLandscape ? H * 0.06 : W * 0.044);

  const iw = photoImg.naturalWidth || photoImg.width;
  const ih = photoImg.naturalHeight || photoImg.height;
  const isPhotoPortrait = ih > iw * 1.05;

  let wasFramed = false;
  ctx.save();
  drawRoundedRect(ctx, inset, inset, fw, fh, radius);
  ctx.clip();

  wasFramed = drawSmartPhotoInBox(
    ctx,
    photoImg,
    inset,
    inset,
    fw,
    fh,
    opts.focalX,
    opts.focalY,
    opts.fitMode || 'smart',
    isLandscape && isPhotoPortrait
      ? {
          safeInsetLeft: Math.round(fw * 0.48),
          safeInsetRight: Math.round(W * 0.042),
          safeInsetTop: Math.round(H * 0.048) + logoH + Math.round(H * 0.03),
          safeInsetBottom: Math.round(H * 0.048),
        }
      : {
          safeInsetLeft: Math.round(W * 0.052),
          safeInsetRight: Math.round(W * 0.052),
          safeInsetTop: Math.round(H * 0.05) + logoH + Math.round(H * 0.03),
          safeInsetBottom: Math.round(fh * (isLandscape ? 0.34 : 0.27)),
        }
  );

  if (!wasFramed) {
    const topG = ctx.createLinearGradient(0, inset, 0, inset + fh * 0.22);
    topG.addColorStop(0, 'rgba(11, 9, 23, 0.68)');
    topG.addColorStop(1, 'rgba(11, 9, 23, 0)');
    ctx.fillStyle = topG;
    ctx.fillRect(inset, inset, fw, fh * 0.22);

    const botStart = inset + fh * (isLandscape ? 0.44 : 0.54);
    const botG = ctx.createLinearGradient(0, botStart, 0, inset + fh);
    botG.addColorStop(0, 'rgba(11, 9, 23, 0)');
    botG.addColorStop(0.5, 'rgba(11, 9, 23, 0.62)');
    botG.addColorStop(1, 'rgba(11, 9, 23, 0.92)');
    ctx.fillStyle = botG;
    ctx.fillRect(inset, botStart, fw, inset + fh - botStart);
  }
  ctx.restore();

  ctx.save();
  drawRoundedRect(ctx, inset, inset, fw, fh, radius);
  ctx.strokeStyle = createBrandGradient(ctx, inset, inset, inset + fw, inset + fh);
  ctx.lineWidth = Math.max(2.5, Math.round(Math.min(W, H) * 0.0032));
  ctx.stroke();
  ctx.restore();

  drawLogoLockup(ctx, symbolImg, padX, padTop, logoH, '#FFFFFF');

  const tagSize = Math.round(isLandscape ? H * 0.022 : W * 0.019);
  ctx.font = `700 ${tagSize}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = '#E5D9FF';
  ctx.textBaseline = 'middle';
  const tagText = opts.eventTag.toUpperCase();
  ctx.fillText(tagText, W - padX - ctx.measureText(tagText).width, padTop + logoH / 2);

  const useLeftCol = isLandscape && wasFramed && isPhotoPortrait;
  const maxW = useLeftCol
    ? Math.round(W * 0.4)
    : isLandscape
    ? Math.round(W * 0.66)
    : W - padX * 2;
  const headlineSize = Math.round(
    useLeftCol ? H * 0.064 : isLandscape ? H * 0.066 : isStory ? W * 0.062 : W * 0.054
  );
  const subSize = Math.round(isLandscape ? H * 0.027 : W * 0.024);
  const webSize = Math.round(isLandscape ? H * 0.023 : W * 0.021);

  ctx.font = `700 ${headlineSize}px "Space Grotesk", "Plus Jakarta Sans", sans-serif`;
  const lines = wrapText(ctx, opts.headline, maxW, useLeftCol ? 3 : 2);
  const hasSub = opts.showSubtitle && opts.subtitle.trim().length > 0;

  const blockH =
    lines.length * Math.round(headlineSize * 1.1) +
    (hasSub ? Math.round(subSize * 1.55) : 0) +
    Math.round(webSize * 1.85);

  let curY = useLeftCol
    ? Math.round((H - blockH) * 0.54)
    : H - padBot - blockH;

  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'top';
  for (const line of lines) {
    ctx.fillText(line, padX, curY);
    curY += Math.round(headlineSize * 1.1);
  }

  if (hasSub) {
    curY += Math.round(subSize * 0.4);
    ctx.font = `400 ${subSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = 'rgba(238, 236, 250, 0.85)';
    const subLines = wrapText(ctx, opts.subtitle, maxW, useLeftCol ? 2 : 1);
    for (const s of subLines) {
      ctx.fillText(s, padX, curY);
      curY += Math.round(subSize * 1.4);
    }
  }

  const footY = H - padBot;
  ctx.font = `600 ${webSize}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'bottom';
  ctx.fillText(opts.website, padX, footY);

  if (!useLeftCol) {
    const micro = 'INFINIO TECHNOLOGY SOLUTIONS';
    ctx.font = `600 ${Math.round(webSize * 0.8)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
    ctx.fillText(micro, W - padX - ctx.measureText(micro).width, footY);
  }
}

/* ============================================================================
 * 5. AGENCY-GRADE EDITORIAL MULTI-PHOTO COLLAGE ENGINE
 *    - 2-Photo: Diagonal Blade Split with Glowing Infinio Gradient Divider (or
 *               Full-Bleed Hero + Elevated Floating Inset Card)
 *    - 3-Photo: Asymmetric Architectural Triptych (62/38 staggered ratio)
 *    - 4-Photo: Interlocking Golden-Ratio Mosaic (62/38 & 38/62) + Floating
 *               Frosted-Glass Infinio Emblem Seal
 * ========================================================================== */
function renderCollagePoster(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  isLandscape: boolean,
  isStory: boolean,
  imgs: HTMLImageElement[],
  meta: { src: string; focalX?: number; focalY?: number }[],
  symbolImg: HTMLImageElement,
  opts: PosterRenderOptions
) {
  const isLight = opts.theme === 'gallery-white';
  const isLuminous = opts.theme === 'luminous-pr';

  // Rich editorial canvas backdrop
  ctx.fillStyle = isLight ? '#FAF9FE' : '#0B0918';
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural ambient lighting
  if (!isLight) {
    const g1 = ctx.createRadialGradient(W * 0.12, H * 0.9, 0, W * 0.12, H * 0.9, W * 0.65);
    g1.addColorStop(0, 'rgba(107, 47, 245, 0.24)');
    g1.addColorStop(0.5, 'rgba(233, 39, 185, 0.08)');
    g1.addColorStop(1, 'rgba(11, 9, 24, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    const g2 = ctx.createRadialGradient(W * 0.9, H * 0.12, 0, W * 0.9, H * 0.12, W * 0.5);
    g2.addColorStop(0, 'rgba(22, 93, 255, 0.16)');
    g2.addColorStop(1, 'rgba(11, 9, 24, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);
  } else {
    const gLight = ctx.createRadialGradient(W * 0.88, H * 0.08, 0, W * 0.88, H * 0.08, W * 0.6);
    gLight.addColorStop(0, 'rgba(107, 47, 245, 0.07)');
    gLight.addColorStop(1, 'rgba(250, 249, 254, 0)');
    ctx.fillStyle = gLight;
    ctx.fillRect(0, 0, W, H);
  }

  // Signature 5px Infinio gradient strips
  const stripH = Math.max(5, Math.round(H * 0.0055));
  ctx.fillStyle = createBrandGradient(ctx, 0, 0, W, 0);
  ctx.fillRect(0, 0, W, stripH);
  ctx.fillRect(0, H - stripH, W, stripH);

  const padX = Math.round(W * (isLandscape ? 0.038 : 0.048));
  const padY = Math.round(H * (isStory ? 0.055 : isLandscape ? 0.062 : 0.045));
  const gap = Math.round(Math.min(W, H) * 0.018);
  const tileR = Math.round(Math.min(W, H) * 0.024);

  const drawLuxuryTile = (
    img: HTMLImageElement,
    fx: number,
    fy: number,
    x: number,
    y: number,
    w: number,
    h: number,
    elevated = false
  ) => {
    // Soft architectural elevation shadow
    ctx.save();
    ctx.shadowColor = isLight ? 'rgba(23, 21, 43, 0.14)' : 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = elevated ? Math.round(Math.min(W, H) * 0.045) : Math.round(Math.min(W, H) * 0.022);
    ctx.shadowOffsetY = elevated ? Math.round(Math.min(W, H) * 0.014) : Math.round(Math.min(W, H) * 0.008);
    drawRoundedRect(ctx, x, y, w, h, tileR);
    ctx.fillStyle = isLight ? '#FFFFFF' : '#141128';
    ctx.fill();
    ctx.restore();

    // Clipped photo
    ctx.save();
    drawRoundedRect(ctx, x, y, w, h, tileR);
    ctx.clip();
    drawCoverImage(ctx, img, x, y, w, h, fx, fy);

    // Subtle cinematic edge vignette for cohesion
    const vig = ctx.createLinearGradient(x, y + h * 0.7, x, y + h);
    vig.addColorStop(0, 'rgba(11, 9, 24, 0)');
    vig.addColorStop(1, 'rgba(11, 9, 24, 0.24)');
    ctx.fillStyle = vig;
    ctx.fillRect(x, y + h * 0.7, w, h * 0.3);
    ctx.restore();

    // Delicate precision border
    ctx.save();
    drawRoundedRect(ctx, x, y, w, h, tileR);
    ctx.strokeStyle = elevated
      ? isLight
        ? '#FFFFFF'
        : 'rgba(255, 255, 255, 0.85)'
      : isLuminous
      ? createBrandGradient(ctx, x, y, x + w, y + h)
      : isLight
      ? 'rgba(23, 21, 43, 0.08)'
      : 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = elevated ? Math.max(3, Math.round(Math.min(W, H) * 0.004)) : isLuminous ? 2 : 1.25;
    ctx.stroke();
    ctx.restore();
  };

  // Helper: Draw a diagonal-blade 2-photo editorial split inside (gx, gy, gw, gh)
  const drawDiagonalDuo = (gx: number, gy: number, gw: number, gh: number) => {
    const slant = Math.round(gw * 0.11);
    const midX = gx + gw * 0.5;

    ctx.save();
    drawRoundedRect(ctx, gx, gy, gw, gh, tileR);
    ctx.clip();

    // Left/Top diagonal polygon (Photo 1)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(midX + slant, gy);
    ctx.lineTo(midX - slant, gy + gh);
    ctx.lineTo(gx, gy + gh);
    ctx.closePath();
    ctx.clip();
    drawCoverImage(
      ctx,
      imgs[0],
      gx,
      gy,
      gw * 0.64,
      gh,
      meta[0].focalX ?? 0.5,
      meta[0].focalY ?? 0.32
    );
    ctx.restore();

    // Right/Bottom diagonal polygon (Photo 2)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(midX + slant, gy);
    ctx.lineTo(gx + gw, gy);
    ctx.lineTo(gx + gw, gy + gh);
    ctx.lineTo(midX - slant, gy + gh);
    ctx.closePath();
    ctx.clip();
    drawCoverImage(
      ctx,
      imgs[1],
      gx + gw * 0.36,
      gy,
      gw * 0.64,
      gh,
      meta[1].focalX ?? 0.5,
      meta[1].focalY ?? 0.32
    );
    ctx.restore();

    // Glowing Infinio gradient blade seam dividing the two photos
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(midX + slant, gy - 4);
    ctx.lineTo(midX - slant, gy + gh + 4);
    ctx.strokeStyle = isLight ? '#FFFFFF' : '#0B0918';
    ctx.lineWidth = Math.max(8, Math.round(Math.min(W, H) * 0.012));
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(midX + slant, gy - 4);
    ctx.lineTo(midX - slant, gy + gh + 4);
    ctx.strokeStyle = createBrandGradient(ctx, midX + slant, gy, midX - slant, gy + gh);
    ctx.lineWidth = Math.max(3, Math.round(Math.min(W, H) * 0.004));
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    // Crisp outer frame stroke
    ctx.save();
    drawRoundedRect(ctx, gx, gy, gw, gh, tileR);
    ctx.strokeStyle = isLight ? 'rgba(23, 21, 43, 0.1)' : 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  };

  // Helper: Draw a floating frosted-glass Infinio Seal Medallion at (cx, cy)
  const drawCenterSeal = (cx: number, cy: number, radius: number) => {
    ctx.save();
    ctx.shadowColor = 'rgba(11, 9, 24, 0.38)';
    ctx.shadowBlur = Math.round(radius * 0.65);
    ctx.shadowOffsetY = Math.round(radius * 0.18);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = isLight ? '#FFFFFF' : '#120F26';
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = createBrandGradient(ctx, cx - radius, cy - radius, cx + radius, cy + radius);
    ctx.lineWidth = Math.max(2.5, Math.round(radius * 0.075));
    ctx.stroke();

    const symSize = Math.round(radius * 1.18);
    ctx.drawImage(symbolImg, cx - symSize / 2, cy - symSize / 2, symSize, symSize);
    ctx.restore();
  };

  // Helper: Draw the editorial layout inside any bounding box (gx, gy, gw, gh)
  const drawEditorialCollageInBox = (gx: number, gy: number, gw: number, gh: number) => {
    const count = imgs.length;

    if (count === 2) {
      if (isStory) {
        // Story 2-Photo: Full hero top (62%) + overlapping floating inset card anchored bottom-right!
        const heroH = Math.round(gh * 0.72);
        drawLuxuryTile(imgs[0], meta[0].focalX ?? 0.5, meta[0].focalY ?? 0.3, gx, gy, gw, heroH);
        const insetW = Math.round(gw * 0.64);
        const insetH = Math.round(gh * 0.42);
        const insetX = gx + gw - insetW;
        const insetY = gy + gh - insetH;
        drawLuxuryTile(
          imgs[1],
          meta[1].focalX ?? 0.5,
          meta[1].focalY ?? 0.3,
          insetX,
          insetY,
          insetW,
          insetH,
          true
        );
      } else {
        // Diagonal Blade Split with Glowing Infinio Gradient Divider!
        drawDiagonalDuo(gx, gy, gw, gh);
        drawCenterSeal(gx + gw * 0.5, gy + gh * 0.5, Math.round(Math.min(gw, gh) * 0.082));
      }
    } else if (count === 3) {
      if (isLandscape) {
        // Landscape 3-Photo: Asymmetric 60% Feature Left + Staggered 56%/44% Right
        const leftW = Math.round((gw - gap) * 0.58);
        const rightW = gw - gap - leftW;
        const topH = Math.round((gh - gap) * 0.56);
        const botH = gh - gap - topH;
        drawLuxuryTile(imgs[0], meta[0].focalX ?? 0.5, meta[0].focalY ?? 0.3, gx, gy, leftW, gh);
        drawLuxuryTile(imgs[1], meta[1].focalX ?? 0.5, meta[1].focalY ?? 0.3, gx + leftW + gap, gy, rightW, topH);
        drawLuxuryTile(imgs[2], meta[2].focalX ?? 0.5, meta[2].focalY ?? 0.3, gx + leftW + gap, gy + topH + gap, rightW, botH);
        drawCenterSeal(gx + leftW + gap / 2, gy + topH + gap / 2, Math.round(Math.min(gw, gh) * 0.082));
      } else {
        // Square/Portrait/Story 3-Photo: 58% Feature Top + Asymmetric 58%/42% Bottom Pair
        const topH = Math.round((gh - gap) * 0.56);
        const botH = gh - gap - topH;
        const botLeftW = Math.round((gw - gap) * 0.58);
        const botRightW = gw - gap - botLeftW;
        drawLuxuryTile(imgs[0], meta[0].focalX ?? 0.5, meta[0].focalY ?? 0.3, gx, gy, gw, topH);
        drawLuxuryTile(imgs[1], meta[1].focalX ?? 0.5, meta[1].focalY ?? 0.3, gx, gy + topH + gap, botLeftW, botH);
        drawLuxuryTile(imgs[2], meta[2].focalX ?? 0.5, meta[2].focalY ?? 0.3, gx + botLeftW + gap, gy + topH + gap, botRightW, botH);
        drawCenterSeal(gx + botLeftW + gap / 2, gy + topH + gap / 2, Math.round(Math.min(gw, gh) * 0.075));
      }
    } else {
      // 4-Photo INTERLOCKING GOLDEN-RATIO MOSAIC (62/38 top + 38/62 bottom) — NO plain 2x2 squares!
      const row1H = Math.round((gh - gap) * 0.53);
      const row2H = gh - gap - row1H;

      const r1LeftW = Math.round((gw - gap) * 0.62);
      const r1RightW = gw - gap - r1LeftW;

      const r2LeftW = Math.round((gw - gap) * 0.38);
      const r2RightW = gw - gap - r2LeftW;

      drawLuxuryTile(imgs[0], meta[0].focalX ?? 0.5, meta[0].focalY ?? 0.3, gx, gy, r1LeftW, row1H);
      drawLuxuryTile(imgs[1], meta[1].focalX ?? 0.5, meta[1].focalY ?? 0.3, gx + r1LeftW + gap, gy, r1RightW, row1H);
      drawLuxuryTile(imgs[2], meta[2].focalX ?? 0.5, meta[2].focalY ?? 0.3, gx, gy + row1H + gap, r2LeftW, row2H);
      drawLuxuryTile(imgs[3], meta[3].focalX ?? 0.5, meta[3].focalY ?? 0.3, gx + r2LeftW + gap, gy + row1H + gap, r2RightW, row2H);

      // Floating Infinio Medallion bridging the golden-ratio center seam!
      drawCenterSeal(gx + gw * 0.5, gy + row1H + gap / 2, Math.round(Math.min(gw, gh) * 0.08));
    }
  };

  if (isLandscape) {
    // LANDSCAPE: Left clean editorial column (34%) + Right bespoke collage (66%)
    const leftW = Math.round(W * 0.33);
    const gridX = padX + leftW + Math.round(W * 0.032);
    const gridW = W - gridX - padX;
    const gridY = padY;
    const gridH = H - padY * 2;

    drawEditorialCollageInBox(gridX, gridY, gridW, gridH);

    // Left typography panel
    const logoH = Math.round(H * 0.062);
    drawLogoLockup(ctx, symbolImg, padX, padY, logoH, isLight ? '#17152B' : '#FFFFFF');

    const tagSize = Math.round(H * 0.021);
    const headlineSize = Math.round(H * 0.062);
    const subSize = Math.round(H * 0.026);
    const webSize = Math.round(H * 0.023);

    let curY = Math.round(H * 0.33);
    ctx.font = `700 ${tagSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = isLight ? '#6B2FF5' : '#C7B8FF';
    ctx.textBaseline = 'top';
    ctx.fillText(opts.eventTag.toUpperCase(), padX, curY);
    curY += tagSize + Math.round(H * 0.024);

    ctx.font = `700 ${headlineSize}px "Space Grotesk", "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = isLight ? '#17152B' : '#FFFFFF';
    const lines = wrapText(ctx, opts.headline, leftW, 3);
    for (const line of lines) {
      ctx.fillText(line, padX, curY);
      curY += Math.round(headlineSize * 1.12);
    }

    if (opts.showSubtitle && opts.subtitle.trim()) {
      curY += Math.round(H * 0.022);
      ctx.font = `400 ${subSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = isLight ? '#5F5B78' : 'rgba(232, 230, 245, 0.8)';
      const subLines = wrapText(ctx, opts.subtitle, leftW, 2);
      for (const s of subLines) {
        ctx.fillText(s, padX, curY);
        curY += Math.round(subSize * 1.4);
      }
    }

    const footY = H - padY;
    ctx.fillStyle = createBrandGradient(ctx, padX, footY - webSize * 1.9, padX + 44, footY - webSize * 1.9);
    drawRoundedRect(ctx, padX, footY - webSize * 1.9, 44, 4, 2);
    ctx.fill();

    ctx.font = `700 ${webSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = isLight ? '#17152B' : '#FFFFFF';
    ctx.textBaseline = 'bottom';
    ctx.fillText(opts.website, padX, footY);
  } else {
    // SQUARE / PORTRAIT / STORY: Top brand bar, editorial collage (64% height), clean PR footer
    const logoH = Math.round(W * 0.042);
    drawLogoLockup(ctx, symbolImg, padX, padY, logoH, isLight ? '#17152B' : '#FFFFFF');

    const tagSize = Math.round(W * 0.0185);
    ctx.font = `700 ${tagSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = isLight ? '#6B2FF5' : '#C7B8FF';
    ctx.textBaseline = 'middle';
    const tagText = opts.eventTag.toUpperCase();
    ctx.fillText(tagText, W - padX - ctx.measureText(tagText).width, padY + logoH / 2);

    const gridX = padX;
    const gridY = padY + logoH + Math.round(H * 0.024);
    const gridW = W - padX * 2;
    const gridH = Math.round(H * (isStory ? 0.62 : H > W ? 0.65 : 0.64));

    drawEditorialCollageInBox(gridX, gridY, gridW, gridH);

    // Bottom clean PR headline & footer
    let curY = gridY + gridH + Math.round(H * 0.028);
    const headlineSize = Math.round(W * (isStory ? 0.056 : 0.048));
    const subSize = Math.round(W * (isStory ? 0.025 : 0.022));
    const webSize = Math.round(W * 0.021);

    ctx.font = `700 ${headlineSize}px "Space Grotesk", "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = isLight ? '#17152B' : '#FFFFFF';
    ctx.textBaseline = 'top';
    const lines = wrapText(ctx, opts.headline, gridW, 2);
    for (const line of lines) {
      ctx.fillText(line, padX, curY);
      curY += Math.round(headlineSize * 1.12);
    }

    if (opts.showSubtitle && opts.subtitle.trim()) {
      curY += Math.round(H * 0.008);
      ctx.font = `400 ${subSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = isLight ? '#5F5B78' : 'rgba(232, 230, 245, 0.78)';
      const subLine = wrapText(ctx, opts.subtitle, gridW, 1)[0] || '';
      ctx.fillText(subLine, padX, curY);
    }

    const footY = H - padY;
    ctx.font = `700 ${webSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = isLight ? '#17152B' : '#FFFFFF';
    ctx.textBaseline = 'bottom';
    ctx.fillText(opts.website, padX, footY);

    const micro = 'INFINIO TECHNOLOGY SOLUTIONS';
    ctx.font = `600 ${Math.round(webSize * 0.78)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = isLight ? '#7A7596' : 'rgba(255, 255, 255, 0.52)';
    ctx.fillText(micro, W - padX - ctx.measureText(micro).width, footY);
  }
}
