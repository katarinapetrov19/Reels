/* Reels.jsx — trg.si listing rendered in four reel-ad directions.
   Same listing, four treatments to pick from. 1080×1920 each.
   Exports Reel1..Reel4 + REEL_LOOP to window. */

// --- Real listing content (edit here to reuse for any trg.si oglas) ---
const LISTING = {
  category: "Avtomobili",                  // shown UPPERCASE
  title: "Jeep Grand Cherokee SRT8",
  subtitle: "6.1 V8 HEMI",
  price: "10.000,00 €",
  priceShort: "10.000",                    // hero/stamp (currency added separately)
  chips: ["2008", "Bencin", "Avtomatik", "425 KM"],
  specs: [
    ["Letnik", "2008"],
    ["Znamka", "Jeep"],
    ["Gorivo", "Bencin"],
    ["Menjalnik", "Avtomatik"],
    ["Moč", "425 KM"],
  ],
  kicker: "Najdi. Kupi. Prodaj.",
  tagline: "Slovenija. Vsak dan.",
  cta: "trg.si",
};

function Brand() {
  return <span className="wordmark">trg<span className="si">.si</span></span>;
}

function SpecChips() {
  return (
    <div className="spec-chips">
      {LISTING.chips.map((c, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span className="sep"></span>}
          <span>{c}</span>
        </React.Fragment>
      ))}
    </div>
  );
}

function SpecList() {
  return (
    <div className="spec-list">
      {LISTING.specs.map(([k, v], i) => (
        <div className="srow" key={i}>
          <span className="k">{k}</span>
          <span className="v">{v}</span>
        </div>
      ))}
    </div>
  );
}

function Cta() {
  return (
    <span className="cta-pulse" style={{ display: "inline-flex", alignItems: "center", gap: "16px" }}>
      {LISTING.cta}<i className="ph ph-arrow-up-right"></i>
    </span>
  );
}

function Photo({ id }) {
  return (
    <div className="reel-photo">
      <div className="ken">
        <div className="photo-fallback"><i className="ph ph-jeep"></i></div>
        <image-slot id={id} fit="cover" src="assets/jeep-srt8.png"
          placeholder="Naloži fotografijo vozila"></image-slot>
      </div>
    </div>
  );
}

const D = (n) => ({ animationDelay: n + "s" });

/* ---------- DIRECTION 1 — EDITORIAL ---------- */
function Reel1() {
  return (
    <div className="reel d1 play" data-reel data-screen-label="D1 Editorial">
      <Photo id="reel1-photo" />
      <div className="scrim scrim-top"></div>
      <div className="scrim scrim-bottom"></div>
      <div className="reel-ui">
        <div className="reel-top">
          <div className="an-fade" style={D(0.15)}><Brand /></div>
          <div className="cat-pill an-fade" style={D(0.25)}>
            <i className="ph ph-car"></i>{LISTING.category}
          </div>
        </div>
        <div className="reel-bottom">
          <div className="kicker on-deal an-up" style={D(0.45)}>
            <span className="dot"></span>{LISTING.kicker}
          </div>
          <h1 className="item-name an-up" style={D(0.6)}>{LISTING.title}</h1>
          <div className="an-up" style={D(0.78)}>
            <div className="item-sub" style={{ marginTop: 0 }}>{LISTING.subtitle}</div>
          </div>
          <div className="an-up" style={D(0.95)}><SpecChips /></div>
          <div className="price-row an-up" style={D(1.12)}>
            <span className="price-now">{LISTING.price}</span>
          </div>
          <a className="cta an-up" style={D(1.3)}><Cta /></a>
          <div className="subtagline an-fade" style={D(1.5)}>{LISTING.tagline}</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- DIRECTION 2 — PRICE STICKER ---------- */
function Reel2() {
  return (
    <div className="reel d2 play" data-reel data-screen-label="D2 Sticker">
      <Photo id="reel2-photo" />
      <div className="scrim scrim-top"></div>
      <div className="scrim scrim-bottom"></div>
      <div className="stamp">
        <span className="cap">Cena</span>
        <span className="price">{LISTING.priceShort} <small>€</small></span>
      </div>
      <div className="reel-ui">
        <div className="reel-top">
          <div className="an-fade" style={D(0.15)}><Brand /></div>
        </div>
        <div className="reel-bottom">
          <div className="kicker an-tag" style={D(0.5)}>
            <span className="dot"></span>{LISTING.kicker}
          </div>
          <h1 className="item-name an-tag" style={D(0.65)}>{LISTING.title}</h1>
          <div className="an-tag" style={D(0.82)}>
            <div className="item-sub" style={{ marginTop: 0 }}>{LISTING.subtitle}</div>
          </div>
          <div className="an-fade" style={D(1.0)}><SpecChips /></div>
          <a className="cta an-up" style={D(1.25)}><Cta /></a>
          <div className="subtagline an-fade" style={D(1.45)}>{LISTING.tagline}</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- DIRECTION 3 — PRICE HERO ---------- */
function Reel3() {
  return (
    <div className="reel d3 play" data-reel data-screen-label="D3 Price hero">
      <Photo id="reel3-photo" />
      <div className="scrim scrim-top"></div>
      <div className="scrim scrim-bottom"></div>
      <div className="reel-ui">
        <div className="reel-top">
          <div className="an-fade" style={D(0.15)}><Brand /></div>
          <div className="cat-pill an-fade" style={D(0.25)}>
            <i className="ph ph-car"></i>{LISTING.category}
          </div>
        </div>
        <div className="reel-bottom">
          <div className="kicker on-deal an-up" style={D(0.4)}>
            <span className="dot"></span>{LISTING.kicker}
          </div>
          <h1 className="item-name an-up" style={D(0.55)}>{LISTING.title}</h1>
          <div className="hero-price an-wipe" style={D(0.8)}>
            <span className="big">{LISTING.priceShort}</span><span className="cur">€</span>
          </div>
          <div className="an-up" style={D(1.1)}><SpecChips /></div>
          <a className="cta an-up" style={D(1.35)}><Cta /></a>
        </div>
      </div>
    </div>
  );
}

/* ---------- DIRECTION 4 — GALLERY / SPEC PANEL ---------- */
function Reel4() {
  return (
    <div className="reel d4 play" data-reel data-screen-label="D4 Spec panel">
      <Photo id="reel4-photo" />
      <div className="scrim scrim-top"></div>
      <div className="scrim scrim-bottom"></div>
      <div className="frame-border"></div>
      <div className="reel-ui">
        <div className="reel-top">
          <div className="lot an-fade" style={D(0.3)}>{LISTING.category} · 2008</div>
          <div className="an-fade" style={D(0.3)}><Brand /></div>
        </div>
        <div className="reel-bottom">
          <div className="panel an-up" style={D(0.55)}>
            <div className="kicker on-deal" style={{ fontSize: "23px" }}>
              <span className="dot"></span>{LISTING.kicker}
            </div>
            <div>
              <h1 className="item-name">{LISTING.title}</h1>
              <div className="item-sub">{LISTING.subtitle}</div>
            </div>
            <SpecList />
            <div className="panel-row">
              <span className="price-now" style={{ fontSize: "80px" }}>{LISTING.price}</span>
            </div>
            <a className="cta"><Cta /></a>
          </div>
          <div className="subtagline an-fade" style={{ ...D(0.9), marginTop: "26px", textAlign: "center" }}>
            {LISTING.tagline}
          </div>
        </div>
      </div>
    </div>
  );
}

window.REEL_LOOP = 8600;
Object.assign(window, { Reel1, Reel2, Reel3, Reel4, Brand });
