import { useState, useRef, useCallback } from 'react';
import type { Listing } from './types';
import { DEFAULT_LISTING } from './types';
import ReelFrame from './ReelFrame';
import Sidebar from './Sidebar';

// Scale factor: 405/1080 = 0.375
const SCALE = 405 / 1080;
const PREVIEW_W = 405;
const PREVIEW_H = 720;

type Direction = 1 | 2 | 3 | 4;
const DIRECTIONS: Direction[] = [1, 2, 3, 4];
const DIRECTION_LABELS = ['D1 Editorial', 'D2 Sticker', 'D3 Price Hero', 'D4 Spec Panel'];

// Screenshot the live preview at 1080×1920 using the scaled-down preview element
// by rendering the full-size hidden element to a canvas at device pixel ratio

export default function App() {
  const [listing, setListing] = useState<Listing>(DEFAULT_LISTING);
  const [selected, setSelected] = useState<Direction>(1);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const fullRefs = useRef<(HTMLDivElement | null)[]>([null, null, null, null]);

  function handleChange(partial: Partial<Listing>) {
    setListing((prev) => ({ ...prev, ...partial }));
  }

  const handleDownload = useCallback(async () => {
    if (exporting) return;

    // Check if local recording server is running
    try {
      const health = await fetch('http://localhost:7773/health', { signal: AbortSignal.timeout(1000) });
      if (!health.ok) throw new Error('not ok');
    } catch {
      alert('Start the recorder server first:\n\ncd /Users/katarina.petrov/Desktop/Me/Sale/Reel/reel-recorder\nnode server.mjs');
      return;
    }

    setExporting(true);
    setExportProgress(5);

    try {
      const resp = await fetch(`http://localhost:7773/record?reel=${selected}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...listing,
          chips: listing.chips,
          specs: listing.specs,
        }),
      });

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(err.error);
      }

      setExportProgress(90);

      // Download the streamed MP4
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `reel_d${selected}.mp4`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setExportProgress(100);
    } catch (e: unknown) {
      console.error('Export failed:', e);
      alert(`Export failed: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setTimeout(() => { setExporting(false); setExportProgress(0); }, 1000);
    }
  }, [selected, exporting, listing]);

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#F5F5F7' }}>
      <Sidebar listing={listing} onChange={handleChange} onDownload={handleDownload} exporting={exporting} exportProgress={exportProgress} />

      <main style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
        {/* Title bar */}
        <div
          style={{
            padding: '16px 24px',
            borderBottom: '1px solid #E5E7EB',
            background: '#fff',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>
            Izberi dizajn — klikni za izbiro, nato prenesi
          </span>
          <span style={{ fontSize: 12, color: '#9CA3AF' }}>
            ({DIRECTION_LABELS[selected - 1]} izbran)
          </span>
        </div>

        {/* Reel previews row */}
        <div
          style={{
            flex: 1,
            padding: '32px 24px',
            display: 'flex',
            gap: 24,
            alignItems: 'flex-start',
            overflowX: 'auto',
            overflowY: 'auto',
          }}
        >
          {DIRECTIONS.map((dir) => (
            <div
              key={dir}
              style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#6B7280',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                }}
              >
                {DIRECTION_LABELS[dir - 1]}
              </span>
              <div
                onClick={() => setSelected(dir)}
                style={{
                  width: PREVIEW_W,
                  height: PREVIEW_H,
                  overflow: 'hidden',
                  cursor: 'pointer',
                  borderRadius: 8,
                  outline: selected === dir ? `3px solid #5F5BEF` : '3px solid transparent',
                  outlineOffset: 2,
                  boxShadow:
                    selected === dir
                      ? '0 0 0 1px rgba(95,91,239,0.2), 0 8px 32px rgba(0,0,0,0.15)'
                      : '0 4px 16px rgba(0,0,0,0.12)',
                  transition: 'outline 0.15s, box-shadow 0.15s',
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    width: 1080,
                    height: 1920,
                    transform: `scale(${SCALE})`,
                    transformOrigin: 'top left',
                  }}
                >
                  <ReelFrame listing={listing} direction={dir} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Hidden full-size reel elements for PNG export */}
      <div
        aria-hidden="true"
        style={{ position: 'absolute', left: -9999, top: 0, pointerEvents: 'none' }}
      >
        {DIRECTIONS.map((dir) => (
          <div
            key={dir}
            ref={(el) => { fullRefs.current[dir - 1] = el; }}
            style={{ width: 1080, height: 1920, overflow: 'hidden' }}
          >
            <ReelFrame listing={listing} direction={dir} />
          </div>
        ))}
      </div>
    </div>
  );
}
