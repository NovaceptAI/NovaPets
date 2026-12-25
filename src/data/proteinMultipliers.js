// Protein Price Multipliers
// Base protein is chicken_mixed (multiplier 1.0)
// Price = (protein_grams / 100) × base_rate × protein_multiplier + add-ons

const proteinMultipliers = {
  base_protein: "chicken_mixed",
  base_rate: 40, // ₹40 per 100g of base protein (chicken_mixed)

  multipliers: {
    chicken_mixed: {
      label: "Chicken (Whole Mix)",
      multiplier: 1.0
    },
    chicken_breast: {
      label: "Chicken Breast",
      multiplier: 1.15
    },
    chicken_leg: {
      label: "Chicken Leg",
      multiplier: 1.15
    },
    chicken_liver: {
      label: "Chicken Liver",
      multiplier: 0.85
    },

    sardines: {
      label: "Sardines",
      multiplier: 1.0
    },
    mackerel: {
      label: "Mackerel",
      multiplier: 1.1
    },
    basa: {
      label: "Basa",
      multiplier: 1.4
    },
    tuna: {
      label: "Tuna",
      multiplier: 1.7
    },
    sole: {
      label: "Sole Fish",
      multiplier: 1.8
    },
    salmon: {
      label: "Salmon",
      multiplier: 2.0
    },

    paneer: {
      label: "Paneer",
      multiplier: 1.3
    },

    goat_lean: {
      label: "Goat / Lean Mutton",
      multiplier: 2.0
    },
    lamb_fatty: {
      label: "Fatty Mutton",
      multiplier: 1.8
    },
    mutton_liver: {
      label: "Mutton Liver",
      multiplier: 1.9
    },

    egg_whole: {
      label: "Whole Egg",
      multiplier: 0.4
    },
    egg_white: {
      label: "Egg White",
      multiplier: 0.35
    }
  }
};

export default proteinMultipliers;
