// Remembers the pet's name and bowl size on this device only.
const PET_KEY = 'novapets-pet';
const SIZES = ['XS', 'S', 'M', 'L'];

export const loadPet = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(PET_KEY)) || {};
    return {
      name: typeof saved.name === 'string' ? saved.name.slice(0, 20) : '',
      size: SIZES.includes(saved.size) ? saved.size : 'XS'
    };
  } catch {
    return { name: '', size: 'XS' };
  }
};

export const savePet = (pet) => {
  try {
    localStorage.setItem(PET_KEY, JSON.stringify(pet));
  } catch {
    // Private browsing can refuse storage. The page still works without it.
  }
};
