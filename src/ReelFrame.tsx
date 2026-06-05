import React from 'react';
import type { Listing } from './types';

interface ReelProps {
  listing: Listing;
}

function Brand() {
  return <span className="wordmark">trg<span className="si">.si</span></span>;
}

function SpecChips({ chips }: { chips: string[] }) {
  return (
    <div className="spec-chips">
      {chips.map((c, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span className="sep"></span>}
          <span>{c}</span>
        </React.Fragment>
      ))}
    </div>
  );
}

function SpecList({ specs }: { specs: [string, string][] }) {
  return (
    <div className="spec-list">
      {specs.map(([k, v], i) => (
        <div className="srow" key={i}>
          <span className="k">{k}</span>
          <span className="v">{v}</span>
        </div>
      ))}
    </div>
  );
}

function Cta({ label }: { label: string }) {
  return (
    <span className="cta-pulse" style={{ display: 'inline-flex', alignItems: 'center', gap: '16px' }}>
      {label}<i className="ph ph-arrow-up-right"></i>
    </span>
  );
}

function Photo({ photoUrl }: { photoUrl: string }) {
  return (
    <div className="reel-photo">
      <div className="ken">
        <div className="photo-fallback"><i className="ph ph-jeep"></i></div>
        <img
          src={photoUrl || '/assets/jeep-srt8.png'}
          style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', inset: 0 }}
          alt=""
        />
      </div>
    </div>
  );
}

const D = (n: number): React.CSSProperties => ({ animationDelay: n + 's' });

/* ---------- DIRECTION 1 — EDITORIAL ---------- */
export function Reel1({ listing }: ReelProps) {
  return (
    <div
      className="reel d1 play"
      data-reel=""
      data-screen-label="D1 Editorial"
      style={{ '--accent': listing.accent } as React.CSSProperties}
    >
      <Photo photoUrl={listing.photoUrl} />
      <div className="scrim scrim-top"></div>
      <div className="scrim scrim-bottom"></div>
      <div className="reel-ui">
        <div className="reel-top">
          <div className="an-fade" style={D(0.15)}><Brand /></div>
          <div className="cat-pill an-fade" style={D(0.25)}>
            <i className="ph ph-car"></i>{listing.category}
          </div>
        </div>
        <div className="reel-bottom">
          <div className="kicker on-deal an-up" style={D(0.45)}>
            <span className="dot"></span>{listing.kicker}
          </div>
          <h1 className="item-name an-up" style={D(0.6)}>{listing.title}</h1>
          <div className="an-up" style={D(0.78)}>
            <div className="item-sub" style={{ marginTop: 0 }}>{listing.subtitle}</div>
          </div>
          <div className="an-up" style={D(0.95)}><SpecChips chips={listing.chips} /></div>
          <div className="price-row an-up" style={D(1.12)}>
            <span className="price-now">{listing.price}</span>
          </div>
          <a className="cta an-up" style={D(1.3)}><Cta label={listing.cta} /></a>
          <div className="subtagline an-fade" style={D(1.5)}>{listing.tagline}</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- DIRECTION 2 — PRICE STICKER ---------- */
export function Reel2({ listing }: ReelProps) {
  return (
    <div
      className="reel d2 play"
      data-reel=""
      data-screen-label="D2 Sticker"
      style={{ '--accent': listing.accent } as React.CSSProperties}
    >
      <Photo photoUrl={listing.photoUrl} />
      <div className="scrim scrim-top"></div>
      <div className="scrim scrim-bottom"></div>
      <div className="stamp">
        <span className="cap">Cena</span>
        <span className="price">{listing.priceShort} <small>€</small></span>
      </div>
      <div className="reel-ui">
        <div className="reel-top">
          <div className="an-fade" style={D(0.15)}><Brand /></div>
        </div>
        <div className="reel-bottom">
          <div className="kicker an-tag" style={D(0.5)}>
            <span className="dot"></span>{listing.kicker}
          </div>
          <h1 className="item-name an-tag" style={D(0.65)}>{listing.title}</h1>
          <div className="an-tag" style={D(0.82)}>
            <div className="item-sub" style={{ marginTop: 0 }}>{listing.subtitle}</div>
          </div>
          <div className="an-fade" style={D(1.0)}><SpecChips chips={listing.chips} /></div>
          <a className="cta an-up" style={D(1.25)}><Cta label={listing.cta} /></a>
          <div className="subtagline an-fade" style={D(1.45)}>{listing.tagline}</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- DIRECTION 3 — PRICE HERO ---------- */
export function Reel3({ listing }: ReelProps) {
  return (
    <div
      className="reel d3 play"
      data-reel=""
      data-screen-label="D3 Price hero"
      style={{ '--accent': listing.accent } as React.CSSProperties}
    >
      <Photo photoUrl={listing.photoUrl} />
      <div className="scrim scrim-top"></div>
      <div className="scrim scrim-bottom"></div>
      <div className="reel-ui">
        <div className="reel-top">
          <div className="an-fade" style={D(0.15)}><Brand /></div>
          <div className="cat-pill an-fade" style={D(0.25)}>
            <i className="ph ph-car"></i>{listing.category}
          </div>
        </div>
        <div className="reel-bottom">
          <div className="kicker on-deal an-up" style={D(0.4)}>
            <span className="dot"></span>{listing.kicker}
          </div>
          <h1 className="item-name an-up" style={D(0.55)}>{listing.title}</h1>
          <div className="hero-price an-wipe" style={D(0.8)}>
            <span className="big">{listing.priceShort}</span><span className="cur">€</span>
          </div>
          <div className="an-up" style={D(1.1)}><SpecChips chips={listing.chips} /></div>
          <a className="cta an-up" style={D(1.35)}><Cta label={listing.cta} /></a>
        </div>
      </div>
    </div>
  );
}

/* ---------- DIRECTION 4 — GALLERY / SPEC PANEL ---------- */
export function Reel4({ listing }: ReelProps) {
  return (
    <div
      className="reel d4 play"
      data-reel=""
      data-screen-label="D4 Spec panel"
      style={{ '--accent': listing.accent } as React.CSSProperties}
    >
      <Photo photoUrl={listing.photoUrl} />
      <div className="scrim scrim-top"></div>
      <div className="scrim scrim-bottom"></div>
      <div className="frame-border"></div>
      <div className="reel-ui">
        <div className="reel-top">
          <div className="lot an-fade" style={D(0.3)}>{listing.category} · {listing.chips[0] ?? ''}</div>
          <div className="an-fade" style={D(0.3)}><Brand /></div>
        </div>
        <div className="reel-bottom">
          <div className="panel an-up" style={D(0.55)}>
            <div className="kicker on-deal" style={{ fontSize: '23px' }}>
              <span className="dot"></span>{listing.kicker}
            </div>
            <div>
              <h1 className="item-name">{listing.title}</h1>
              <div className="item-sub">{listing.subtitle}</div>
            </div>
            <SpecList specs={listing.specs} />
            <div className="panel-row">
              <span className="price-now" style={{ fontSize: '80px' }}>{listing.price}</span>
            </div>
            <a className="cta"><Cta label={listing.cta} /></a>
          </div>
          <div className="subtagline an-fade" style={{ ...D(0.9), marginTop: '26px', textAlign: 'center' }}>
            {listing.tagline}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Switcher ---------- */
interface ReelFrameProps {
  listing: Listing;
  direction: 1 | 2 | 3 | 4;
}

export default function ReelFrame({ listing, direction }: ReelFrameProps) {
  switch (direction) {
    case 1: return <Reel1 listing={listing} />;
    case 2: return <Reel2 listing={listing} />;
    case 3: return <Reel3 listing={listing} />;
    case 4: return <Reel4 listing={listing} />;
  }
}
