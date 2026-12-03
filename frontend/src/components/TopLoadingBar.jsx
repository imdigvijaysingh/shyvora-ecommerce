import React from 'react';
import { useTopLoader } from '../context/topLoaderContext';

export default function TopLoadingBar() {
  const {
    visible,
    progress,
    opacity,
    isTransitioning,
    transitionMs,
    fadeDurationMs,
  } = useTopLoader();

  if (!visible) return null;

  return (
    <div
      role="progressbar"
      aria-label="Loading section"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress)}
      className="fixed top-0 left-0 right-0 h-[3px] z-[9999] pointer-events-none"
      style={{
        opacity,
        transition: `opacity ${fadeDurationMs}ms ease-out`,
      }}
    >
      {/* Subtle ambient track along the top edge while loading */}
      <div className="absolute inset-0 bg-sky-500/15" />

      {/* Shiny blue progress line expanding from top-left to right */}
      <div
        className="relative h-full rounded-r-full"
        style={{
          width: `${progress}%`,
          transitionProperty: 'width',
          transitionDuration: isTransitioning ? `${transitionMs}ms` : '0ms',
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          willChange: 'width',
          background:
            'linear-gradient(90deg, #1d4ed8 0%, #2563eb 28%, #0ea5e9 65%, #38bdf8 88%, #bae6fd 100%)',
          boxShadow:
            '0 0 10px rgba(37, 99, 235, 0.65), 0 1px 6px rgba(56, 189, 248, 0.75)',
        }}
      >
        {/* Continuous specular highlight sweep so the bar feels alive */}
        <div className="absolute inset-0 overflow-hidden rounded-r-full">
          <div className="top-loader-shine h-full w-2/5" />
        </div>

        {/* Luminous leading flare at the moving right tip */}
        <span
          aria-hidden="true"
          className="absolute right-0 top-1/2 -translate-y-1/2 h-[4px] w-12 max-w-full rounded-full pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, #7dd3fc 50%, #ffffff 100%)',
            boxShadow:
              '0 0 10px 2px #38bdf8, 0 0 20px 3px rgba(37, 99, 235, 0.85)',
          }}
        />
      </div>
    </div>
  );
}
