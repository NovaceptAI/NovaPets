// Default gram amounts for each tier
// Aligned with menu bowl sizes: S=300g, M=500g, L=700g
// Protein/Base/Veg split matches NOVAPETS_MENU.json percentages

const tierDefaults = {
  S: {
    protein_g: 120,
    base_g: 120,
    veg_g: 60
  },
  M: {
    protein_g: 225,
    base_g: 175,
    veg_g: 100
  },
  L: {
    protein_g: 350,
    base_g: 210,
    veg_g: 140
  }
};

export default tierDefaults;
