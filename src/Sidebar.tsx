import React, { useRef } from 'react';
import type { Listing } from './types';

const ACCENT_PRESETS = ['#5F5BEF', '#16A34A', '#D97706', '#DC2626'];

interface SidebarProps {
  listing: Listing;
  onChange: (partial: Partial<Listing>) => void;
  onDownload: () => void;
  exporting?: boolean;
  exportProgress?: number;
}

export default function Sidebar({ listing, onChange, onDownload, exporting = false, exportProgress = 0 }: SidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFile(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        onChange({ photoUrl: e.target.result as string });
      }
    };
    reader.readAsDataURL(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) handleFile(file);
  }

  function handleChipsChange(value: string) {
    onChange({ chips: value.split(',').map((s) => s.trim()).filter(Boolean) });
  }

  function handleSpecsChange(value: string) {
    const specs: [string, string][] = value
      .split('\n')
      .map((line) => {
        const idx = line.indexOf(':');
        if (idx === -1) return null;
        return [line.slice(0, idx).trim(), line.slice(idx + 1).trim()] as [string, string];
      })
      .filter(Boolean) as [string, string][];
    onChange({ specs });
  }

  const inputClass =
    'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition';
  const labelClass = 'block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1';

  return (
    <aside
      style={{ width: 320, minWidth: 320 }}
      className="h-full flex flex-col bg-gray-50 border-r border-gray-200 overflow-hidden"
    >
      {/* Header */}
      <div className="px-5 pt-5 pb-3 border-b border-gray-200 bg-white flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="font-bold text-gray-900 text-base tracking-tight">
            trg<span style={{ color: listing.accent }}>.si</span>
          </span>
          <span className="text-gray-400 text-sm">Reel Editor</span>
        </div>
      </div>

      {/* Scrollable form */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">

        {/* Photo */}
        <div>
          <label className={labelClass}>Fotografija</label>
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileInputRef.current?.click()}
            className="relative border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-indigo-400 transition overflow-hidden"
            style={{ height: 100 }}
          >
            {listing.photoUrl ? (
              <img
                src={listing.photoUrl}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 text-xs gap-1">
                <i className="ph ph-upload-simple text-xl"></i>
                <span>Povleci ali klikni za nalaganje</span>
              </div>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
          {listing.photoUrl && (
            <button
              onClick={() => onChange({ photoUrl: '' })}
              className="mt-1 text-xs text-gray-400 hover:text-red-500 transition"
            >
              Odstrani fotografijo
            </button>
          )}
        </div>

        {/* Category */}
        <div>
          <label className={labelClass}>Kategorija</label>
          <input
            className={inputClass}
            value={listing.category}
            onChange={(e) => onChange({ category: e.target.value })}
          />
        </div>

        {/* Title */}
        <div>
          <label className={labelClass}>Naslov</label>
          <input
            className={inputClass}
            value={listing.title}
            onChange={(e) => onChange({ title: e.target.value })}
          />
        </div>

        {/* Subtitle */}
        <div>
          <label className={labelClass}>Podnaslov</label>
          <input
            className={inputClass}
            value={listing.subtitle}
            onChange={(e) => onChange({ subtitle: e.target.value })}
          />
        </div>

        {/* Price */}
        <div>
          <label className={labelClass}>Cena (polna)</label>
          <input
            className={inputClass}
            value={listing.price}
            onChange={(e) => onChange({ price: e.target.value })}
            placeholder="10.000,00 €"
          />
        </div>

        {/* Price short */}
        <div>
          <label className={labelClass}>Cena (kratka)</label>
          <input
            className={inputClass}
            value={listing.priceShort}
            onChange={(e) => onChange({ priceShort: e.target.value })}
            placeholder="10.000"
          />
        </div>

        {/* Chips */}
        <div>
          <label className={labelClass}>Oznake (vejica)</label>
          <input
            className={inputClass}
            value={listing.chips.join(', ')}
            onChange={(e) => handleChipsChange(e.target.value)}
            placeholder="2008, Bencin, Avtomatik, 425 KM"
          />
        </div>

        {/* Specs */}
        <div>
          <label className={labelClass}>Specifikacije (Ključ: Vrednost)</label>
          <textarea
            className={inputClass + ' resize-none'}
            rows={5}
            value={listing.specs.map(([k, v]) => `${k}: ${v}`).join('\n')}
            onChange={(e) => handleSpecsChange(e.target.value)}
            placeholder={'Letnik: 2008\nZnamka: Jeep'}
          />
        </div>

        {/* Kicker */}
        <div>
          <label className={labelClass}>Kicker</label>
          <input
            className={inputClass}
            value={listing.kicker}
            onChange={(e) => onChange({ kicker: e.target.value })}
          />
        </div>

        {/* Tagline */}
        <div>
          <label className={labelClass}>Tagline</label>
          <input
            className={inputClass}
            value={listing.tagline}
            onChange={(e) => onChange({ tagline: e.target.value })}
          />
        </div>

        {/* CTA */}
        <div>
          <label className={labelClass}>CTA</label>
          <input
            className={inputClass}
            value={listing.cta}
            onChange={(e) => onChange({ cta: e.target.value })}
          />
        </div>

        {/* Accent color */}
        <div>
          <label className={labelClass}>Barva poudarka</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={listing.accent}
              onChange={(e) => onChange({ accent: e.target.value })}
              className="w-9 h-9 rounded-lg border border-gray-200 cursor-pointer p-0.5 bg-white"
            />
            <div className="flex gap-2">
              {ACCENT_PRESETS.map((color) => (
                <button
                  key={color}
                  title={color}
                  onClick={() => onChange({ accent: color })}
                  className="w-7 h-7 rounded-full border-2 transition-transform hover:scale-110"
                  style={{
                    backgroundColor: color,
                    borderColor: listing.accent === color ? '#fff' : 'transparent',
                    outline: listing.accent === color ? `2px solid ${color}` : 'none',
                    outlineOffset: 1,
                  }}
                />
              ))}
            </div>
            <span className="text-xs text-gray-500 font-mono ml-1">{listing.accent}</span>
          </div>
        </div>

      </div>

      {/* Download button */}
      <div className="flex-shrink-0 p-5 border-t border-gray-200 bg-white">
        <button
          onClick={onDownload}
          disabled={exporting}
          className="w-full flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white transition hover:opacity-90 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
          style={{ backgroundColor: listing.accent }}
        >
          {exporting ? (
            <>
              <i className="ph ph-spinner-gap text-base animate-spin"></i>
              Izvoz... {exportProgress}%
            </>
          ) : (
            <>
              <i className="ph ph-film-reel text-base"></i>
              Posnemi MP4
            </>
          )}
        </button>
        {exporting && (
          <div className="mt-2 w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-200"
              style={{ width: `${exportProgress}%`, backgroundColor: listing.accent }}
            />
          </div>
        )}
        <p className="mt-2 text-xs text-gray-400 text-center">
          MP4 1080×1920 · za Instagram Reels · ~30s
        </p>
      </div>
    </aside>
  );
}
