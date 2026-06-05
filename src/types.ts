export interface Listing {
  category: string;
  title: string;
  subtitle: string;
  price: string;
  priceShort: string;
  chips: string[];
  specs: [string, string][];
  kicker: string;
  tagline: string;
  cta: string;
  accent: string;
  photoUrl: string;
}

export const DEFAULT_LISTING: Listing = {
  category: "Avtomobili",
  title: "Jeep Grand Cherokee SRT8",
  subtitle: "6.1 V8 HEMI",
  price: "10.000,00 €",
  priceShort: "10.000",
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
  accent: "#5F5BEF",
  photoUrl: "",
};
