export const brandDirectory = [
  { id: "fluke", name: "Fluke", terms: ["fluke"] },
  { id: "yokogawa", name: "Yokogawa", terms: ["yokogawa"] },
  { id: "leica", name: "Leica", terms: ["leica"] },
  { id: "accretech", name: "ACCRETECH", terms: ["accretech"] },
  { id: "keysight", name: "Keysight", terms: ["keysight"] },
  { id: "rohde-schwarz", name: "Rohde & Schwarz", terms: ["rohde & schwarz", "rohde-schwarz"] },
  { id: "anritsu", name: "Anritsu", terms: ["anritsu"] },
  { id: "tektronix", name: "Tektronix", terms: ["tektronix"] },
];

export function matchesBrand(product: { name?: string; brand?: string }, terms: string[]) {
  const name = String(product.name || "").toLowerCase();
  const brand = String(product.brand || "").toLowerCase();
  return terms.some((term) => name.includes(term) || brand === term);
}
