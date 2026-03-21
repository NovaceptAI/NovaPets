# NovaPets Meal System Rules & Logic Documentation

**Version:** 2.0  
**Last Updated:** January 9, 2026  
**Status:** Master Reference Document

---

## Table of Contents

1. [Menu Bowls (Fixed Recipes)](#menu-bowls-fixed-recipes)
2. [Custom Meals (Build-Your-Own)](#custom-meals-build-your-own)
3. [Veggie-Heavy / Optimized Bowl Variants](#veggie-heavy--optimized-bowl-variants)
4. [Implementation Notes](#implementation-notes)

---

## Menu Bowls (Fixed Recipes)

### Core Principle: **PROTEIN IS THE ANCHOR**

> **CRITICAL RULE:** In all menu bowls, the protein quantity (meat/fish/paneer) is **FIXED per size** and **NEVER CHANGES** based on bowl type or variant. Only rice ↔ vegetables are adjusted.

### 1. Locked Bowl Sizes (Raw Weight)

| Size | Weight | Use Case |
|------|--------|----------|
| **XS** | 100g | Trial portion or topper meal |
| **S** | 300g | Light meal or small dogs |
| **M** | 500g | Complete daily meal (recommended, default) |
| **L** | 700g | High-energy meal for active dogs |

**No deviation from these weights.**

### 2. Protein Percentage by Size (LOCKED)

These percentages determine the **cooked weight distribution** in each bowl:

#### Small (300g)
- **Protein:** 40% → **120g**
- **Carbs (Rice):** 40% → **120g**
- **Veggies:** 20% → **60g**

#### Medium (500g) — DEFAULT RECOMMENDED SIZE
- **Protein:** 45% → **225g**
- **Carbs (Rice):** 35% → **175g**
- **Veggies:** 20% → **100g**

#### Large (700g)
- **Protein:** 50% → **350g**
- **Carbs (Rice):** 30% → **210g**
- **Veggies:** 20% → **140g**

#### Extra Small (100g)
- **Flat pricing model:** ₹80 (see NOVAPETS_MENU.json)
- Distribution follows similar proportions as Small, scaled down

### 3. Why These Numbers Matter

- These numbers define the nutrition framework and recipe philosophy.
- **NOT shown in user-facing UI** (unless user explicitly requests transparency)
- Used to:
  - Keep bowl composition intent consistent by size
  - Validate recipe consistency during menu design
  - Generate nutritional reference values
  - Serve as planning/reference guidance

**Important implementation note:**  
At runtime, menu rendering and checkout use per-item values from `NOVAPETS_MENU.json` (`prices` and `protein_g`) rather than recalculating from percentage tables.

---

## Veggie-Heavy / Optimized Bowl Variants

### Core Principle: **PROTEIN STAYS FIXED, VEGGIES ↔ CARBS TRADE OFF**

Example: **Chicken & Pumpkin Rice Bowl** (veggie-optimized variant)

#### What Changes:
- ✅ **Veggies increase** (more pumpkin)
- ✅ **Carbs (rice) decrease** (less rice)
- ❌ **Protein NEVER changes** (same chicken amount)

#### What Stays the Same:
- ✅ **Total bowl weight unchanged** (still 300g / 500g / 700g)
- ✅ **Protein quantity fixed** (120g / 225g / 350g based on size)

### Example: Medium Bowl (500g) — Standard vs Veggie-Heavy

| Component | Standard Bowl | Veggie-Heavy Bowl |
|-----------|---------------|-------------------|
| **Protein** | 225g | **225g** (FIXED) |
| **Carbs (Rice)** | 175g | **100-125g** (reduced) |
| **Veggies** | 100g | **125-150g** (increased) |
| **Total** | 500g | **500g** (unchanged) |

### Implementation Rule:

```
IF bowl_variant == "veggie_heavy":
  protein_g = FIXED (use size-based protein from table above)
  veggies_g = INCREASE (by 25-50g depending on size)
  carbs_g = DECREASE (to maintain total weight)
  
NEVER:
  - Increase protein because more veggies added
  - Decrease protein to make room for veggies
  - Change total bowl weight
```

### Common Mistake to Avoid:

❌ **WRONG:** "User selected veggie-heavy, let's reduce protein to 200g and add more veggies"  
✅ **CORRECT:** "User selected veggie-heavy, keep protein at 225g, reduce rice from 175g to 125g, increase veggies from 100g to 150g"

---

## Custom Meals (Build-Your-Own)

### Core Principle: **VARIABLE INGREDIENT PRICING + LIVE FEEDBACK**

> **CRITICAL (Current Implementation):** Custom meal price is variable and ingredient-driven. Tier is used as classification feedback, not as fixed billing.

### 1. Custom Meal Flow (Current Behavior)

```
Step 1: User selects one or more proteins (up to 4)
         ↓
Step 2: User sets grams (or egg count) for selected proteins
         ↓
Step 3: User sets base type + grams (default base starts at 100g)
         ↓
Step 4: User adds vegetables and sets grams
         ↓
Step 5: User adds optional toppers
         ↓
Step 6: System recalculates macros, tier, and price in real time
```

### 2. Protein Tiers (Classification)

| Tier | Protein Range | Reference Value | Use Case |
|------|---------------|-----------------|----------|
| **S** | 0-30g | ₹180 | Light meals, toppers |
| **M** | 31-60g | ₹300 | Regular daily meals |
| **L** | 61-100g | ₹480 | Power meals, active dogs |

Tier label/value is shown for guidance.  
Final custom price is calculated from actual selected ingredients.

### 3. Pricing Formula (Current Code)

```
Protein price =
  Σ [ (protein_grams / 100) × base_rate × protein_multiplier ]

Total price =
  protein_price
  + (base_grams × 0.04)
  + (veg_grams × 0.04)
  + butter_add_on (₹10 if selected)
```

Notes:
- Bone broth is free.
- Multiple proteins are supported and priced independently.

### 4. Input Constraints (Current UI)

- Per-protein grams input capped at 500g in UI.
- Base grams input capped at 500g in UI.
- Per-vegetable grams input capped at 500g in UI.
- No bowl-size selection step in current custom flow.
- No protein-to-bowl-capacity validation step in current custom flow.

---

## Implementation Notes

### For Menu Bowls (NOVAPETS_MENU.json)

Each menu item should have:

```json
{
  "id": "chicken_pumpkin_rice",
  "name": "Chicken & Pumpkin Rice Bowl",
  "protein_g": {
    "S": 120,
    "M": 225,
    "L": 350
  },
  "protein_percentage": {
    "S": 40,
    "M": 45,
    "L": 50
  },
  "internal_notes": "Protein is fixed per size. Veggie-heavy variant reduces rice, increases pumpkin, keeps chicken same."
}
```

### For Custom Meals (MakeYourMeal.jsx)

#### Current Implementation Notes:

1. ✅ User can customize proteins, base, and vegetables directly.
2. ✅ Tier thresholds are aligned to current config:
   - S: 0-30g
   - M: 31-60g
   - L: 61-100g
3. ✅ Pricing is variable based on ingredient grams + multipliers.
4. ℹ️ No bowl-size selection step in current custom builder.

#### Implemented Logic Flow:

```javascript
// 1) add/remove proteins (max 4)
// 2) set grams (or egg count)
// 3) set base type and grams (default 100g base)
// 4) add/remove veggies and set grams
// 5) optional toppers
// 6) recompute macros, tier, and variable price
```

### Validation Checkpoints

Current:
- Protein should be selected (> 0g total).
- UI caps grams inputs at 500 per control.

Optional product guardrail (if you want strict bowl cap):

```javascript
function validateCustomMeal(meal) {
  const errors = [];
  
  if (!meal.protein_g || meal.protein_g < 1) {
    errors.push("Protein must be selected");
  }
  
  if (meal.total_weight_g > 500) {
    errors.push("Custom bowl cannot exceed 500g");
  }
  
  return errors;
}
```

---

## Quick Reference Card

### Menu Bowls
- ✅ Protein is FIXED per size
- ✅ Only rice ↔ veggies adjust
- ✅ Total weight always matches size
- ❌ Never change protein based on variant

### Custom Meals
- ✅ Tier calculated from protein (S: 0-30g, M: 31-60g, L: 61-100g)
- ✅ Price calculated from ingredient grams + multipliers
- ✅ Base starts at 100g by default and is editable
- ✅ Vegetables are user-selected and editable
- ℹ️ No bowl-size derivation step in current custom flow

### Both Systems
- ✅ Protein is the anchor
- ✅ Carbs and veggies are flexible
- ℹ️ Menu cards use item-level `prices` and `protein_g` from `NOVAPETS_MENU.json`

---

## Revision History

- **v2.0** (Jan 9, 2026): Complete rewrite with protein-first logic, tier corrections
- **v1.x**: Legacy system (deprecated)

---

**For questions or clarifications, refer to this document first before making code changes.**
