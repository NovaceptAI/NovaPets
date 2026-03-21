// Ingredient Macro Data - nutritional values per gram.
// Proteins/eggs/vegetables are raw-basis; rice bases are cooked-basis.

const ingredientMacros = {
  proteins: {
    chicken_leg: {
      label: "Chicken Leg (Raw)",
      protein_per_g: 0.18,
      fat_per_g: 0.092,
      carbs_per_g: 0.001,
      fiber_per_g: 0.0
    },
    chicken_breast: {
      label: "Chicken Breast (Raw)",
      protein_per_g: 0.225,
      fat_per_g: 0.026,
      carbs_per_g: 0.0,
      fiber_per_g: 0.0
    },
    chicken_mixed: {
      label: "Whole Chicken Mix (Raw)",
      protein_per_g: 0.186,
      fat_per_g: 0.151,
      carbs_per_g: 0.0,
      fiber_per_g: 0.0
    },
    chicken_liver: {
      label: "Chicken Liver (Raw)",
      protein_per_g: 0.205,
      fat_per_g: 0.058,
      carbs_per_g: 0.007,
      fiber_per_g: 0.0
    },
    goat_lean: {
      label: "Goat / Lean Mutton (Raw)",
      protein_per_g: 0.211,
      fat_per_g: 0.024,
      carbs_per_g: 0.0,
      fiber_per_g: 0.0
    },
     mutton_liver: {
      label: "Mutton Liver (Raw)",
      protein_per_g: 0.268,
      fat_per_g: 0.052,
      carbs_per_g: 0.039,
      fiber_per_g: 0.0
    },
    lamb_fatty: {
      label: "Lamb / Fatty Mutton (Raw)",
      protein_per_g: 0.179,
      fat_per_g: 0.171,
      carbs_per_g: 0.0,
      fiber_per_g: 0.0
    },
    paneer: {
      label: "Paneer",
      protein_per_g: 0.20,
      fat_per_g: 0.22,
      carbs_per_g: 0.045,
      fiber_per_g: 0.0
    }
    
  },

  fish: {
    salmon: {
      label: "Salmon (Raw)",
      protein_per_g: 0.205,
      fat_per_g: 0.134,
      carbs_per_g: 0.0,
      fiber_per_g: 0.0
    },
    mackerel: {
      label: "Mackerel (Raw)",
      protein_per_g: 0.186,
      fat_per_g: 0.139,
      carbs_per_g: 0.0,
      fiber_per_g: 0.0
    },
    sardines: {
      label: "Sardines (Raw)",
      protein_per_g: 0.246,
      fat_per_g: 0.115,
      carbs_per_g: 0.0,
      fiber_per_g: 0.0
    },
    basa: {
      label: "Basa Fillet (Raw)",
      protein_per_g: 0.188,
      fat_per_g: 0.009,
      carbs_per_g: 0.0,
      fiber_per_g: 0.0
    },
    tuna: {
      label: "Tuna (Raw)",
      protein_per_g: 0.29,
      fat_per_g: 0.010,
      carbs_per_g: 0.0,
      fiber_per_g: 0.0
    },
    sole: {
      label: "Sole Fish (Raw)",
      protein_per_g: 0.15,
      fat_per_g: 0.020,
      carbs_per_g: 0.0,
      fiber_per_g: 0.0
    }
  },

  eggs: {
    egg_whole: {
      label: "Whole Egg (Raw, without shell)",
      protein_per_g: 0.126,
      fat_per_g: 0.096,
      carbs_per_g: 0.007,
      fiber_per_g: 0.0
    },
    egg_white: {
      label: "Egg White (Raw)",
      protein_per_g: 0.109,
      fat_per_g: 0.002,
      carbs_per_g: 0.007,
      fiber_per_g: 0.0
    }
  },

  bases: {
    rice_white: {
      label: "White Rice (Cooked)",
      protein_per_g: 0.026,
      fat_per_g: 0.003,
      carbs_per_g: 0.28,
      fiber_per_g: 0.004
    },
    rice_brown: {
      label: "Brown Rice (Cooked)",
      protein_per_g: 0.026,
      fat_per_g: 0.009,
      carbs_per_g: 0.23,
      fiber_per_g: 0.018
    }
  },

  vegetables: {
    pumpkin: {
      label: "Pumpkin (Raw)",
      protein_per_g: 0.01,
      fat_per_g: 0.001,
      carbs_per_g: 0.065,
      fiber_per_g: 0.005
    },
    carrot: {
      label: "Carrot (Raw)",
      protein_per_g: 0.009,
      fat_per_g: 0.002,
      carbs_per_g: 0.10,
      fiber_per_g: 0.028
    },
    green_beans: {
      label: "Green Beans (Raw)",
      protein_per_g: 0.018,
      fat_per_g: 0.001,
      carbs_per_g: 0.07,
      fiber_per_g: 0.033
    },
    sweet_potato: {
      label: "Sweet Potato (Raw)",
      protein_per_g: 0.016,
      fat_per_g: 0.001,
      carbs_per_g: 0.205,
      fiber_per_g: 0.03
    },
    lauki: {
      label: "Lauki / Bottle Gourd (Raw)",
      protein_per_g: 0.003,
      fat_per_g: 0.0,
      carbs_per_g: 0.033,
      fiber_per_g: 0.005
    }
  },

  toppers: {
    broth: {
      label: "Bone Broth",
      protein_per_g: 0.042,
      fat_per_g: 0.002,
      carbs_per_g: 0.0,
      fiber_per_g: 0.0
    }
  }
};

export default ingredientMacros;
