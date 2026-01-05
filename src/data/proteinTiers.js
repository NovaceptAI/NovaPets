// Protein Tier Classification
// Tiers are based on total protein content in grams

const proteinTiers = {
  S: {
    min_protein_g: 0,
    max_protein_g: 24,
    label: "Tier S",
    price: 180
  },
  M: {
    min_protein_g: 25,
    max_protein_g: 45,
    label: "Tier M",
    price: 300
  },
  L: {
    min_protein_g: 46,
    max_protein_g: 999,
    label: "Tier L",
    price: 480
  }
};

export default proteinTiers;
