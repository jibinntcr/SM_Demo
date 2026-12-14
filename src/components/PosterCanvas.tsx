'use client';

import React, { useEffect, useRef, useState } from 'react';
import { PosterRenderOptions, renderPosterToCanvas } from '@/utils/posterRenderer';

interface PosterCanvasProps {
  options: PosterRenderOptions;
  className?: string;
}

export const PosterCanvas: React.FC<PosterCanvasProps> = ({ options, className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rendering, setRendering] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setRendering(true);

    const run = async () => {
      if (!canvasRef.current) return;
      try {
        await renderPosterToCanvas(canvasRef.current, options);
      } catch (err) {
        console.error('Poster render error:', err);
      } finally {
        if (!cancelled) setRendering(false);
      }
    };

    const timer = setTimeout(run, 20);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    options.format.id,
    options.theme,
    options.fitMode,
    options.collageLayout,
    JSON.stringify(options.collagePhotos || []),
    options.photoSrc,
    options.focalX,
    options.focalY,
    options.headline,
    options.subtitle,
    options.showSubtitle,
    options.eventTag,
    options.website,
  ]);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <canvas
        ref={canvasRef}
        className={`block h-full w-full object-contain transition-opacity duration-200 ${
          rendering ? 'opacity-65' : 'opacity-100'
        }`}
      />
      {rendering && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#17152B]/10 backdrop-blur-[1px]">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#6B2FF5] border-t-transparent" />
        </div>
      )}
    </div>
  );
};
