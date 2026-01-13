// Protein Tier Classification
// Tiers are based on total protein content in grams
// Updated to match custom meal rules (see MEAL_SYSTEM_RULES.md)
// Maximum protein for custom meals: 100g

const proteinTiers = {
  S: {
    min_protein_g: 0,
    max_protein_g: 30,
    label: "Tier S",
    price: 180,
    description: "Light meals or toppers"
  },
  M: {
    min_protein_g: 31,
    max_protein_g: 60,
    label: "Tier M",
    price: 300,
    description: "Regular daily meals"
  },
  L: {
    min_protein_g: 61,
    max_protein_g: 100,
    label: "Tier L",
    price: 480,
    description: "Power meals for active dogs"
  }
};

export default proteinTiers;
