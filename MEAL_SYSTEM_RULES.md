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

- **These numbers must exist in internal logic/code** for calculations
- **NOT shown in user-facing UI** (unless user explicitly requests transparency)
- Used to:
  - Calculate actual protein content per size
  - Validate recipe consistency
  - Generate nutritional information
  - Price calculation reference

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

### Core Principle: **PROTEIN FIRST, THEN CALCULATE BOWL**

> **CRITICAL:** Custom meals must fix protein FIRST, then calculate rice + veggies to reach target bowl size. The flow is NEVER reversed.

### 1. Custom Meal Flow (MUST FOLLOW THIS ORDER)

```
Step 1: User selects protein TYPE
         ↓
Step 2: User selects protein GRAMS
         ↓
Step 3: System calculates PROTEIN TIER (S/M/L)
         ↓
Step 4: System calculates PRICE from protein
         ↓
Step 5: System auto-fills RICE + VEGGIES to hit bowl size
         ↓
Step 6: (Optional) User switches to "Veg-Heavy" mode
         → Rice decreases, Veggies increase
         → Protein UNCHANGED
```

### 2. Protein Tiers (LOCKED THRESHOLDS)

| Tier | Protein Range | Price | Use Case |
|------|---------------|-------|----------|
| **S** | 0-30g | ₹180 | Light meals, toppers |
| **M** | 31-60g | ₹300 | Regular daily meals |
| **L** | 61-100g | ₹480 | Power meals, active dogs |

**NO XL TIER. Maximum protein: 100g.**

### 3. Protein Tier ≠ Bowl Size (CRITICAL FIX)

**WRONG ASSUMPTION (common bug):**
- ❌ Tier S → Must be Small bowl
- ❌ Tier M → Must be Medium bowl
- ❌ Tier L → Must be Large bowl

**CORRECT LOGIC:**

Protein tier is **independent** of bowl size. Bowl size is **derived AFTER protein** is selected.

#### Example 1: 60g Protein (Tier M)
- Can be served as:
  - **Small bowl** (300g total): 60g protein + 160g rice + 80g veggies
  - **Medium bowl** (500g total): 60g protein + 300g rice + 140g veggies

#### Example 2: 90g Protein (Tier L)
- Cannot be served as Small bowl (90g protein > 120g max for S)
- Can be served as:
  - **Medium bowl** (500g total): 90g protein + 280g rice + 130g veggies
  - **Large bowl** (700g total): 90g protein + 420g rice + 190g veggies

### 4. Bowl Size Constraints Based on Protein

Based on the protein percentages in section 2:

- **Small bowl (300g max):** Maximum protein = 120g
- **Medium bowl (500g max):** Maximum protein = 225g
- **Large bowl (700g max):** Maximum protein = 350g

**Validation Rules:**
```
IF user_protein_g > 120g:
  disable_small_bowl = true
  
IF user_protein_g > 225g:
  disable_medium_bowl = true
  
IF user_protein_g > 350g:
  show_error = "Maximum protein is 100g (custom tier limit)"
```

### 5. Bowl Fill Rules (Deterministic)

After protein is fixed, calculate remaining components:

#### Default Mode (Regular Bowl)

```
total_bowl_weight = selected_size (300g / 500g / 700g)
protein_g = user_selected_protein_g (FIXED)
veggies_default_percentage = 20%
veggies_g = total_bowl_weight × 0.20

remaining_g = total_bowl_weight - protein_g - veggies_g
rice_g = remaining_g

EXAMPLE (500g bowl, 80g protein):
- protein_g = 80g (fixed)
- veggies_g = 500 × 0.20 = 100g
- rice_g = 500 - 80 - 100 = 320g
```

#### Veg-Heavy Mode (Optimized)

```
total_bowl_weight = selected_size
protein_g = user_selected_protein_g (STILL FIXED)
veggies_heavy_percentage = 30-35% (instead of 20%)

IF veg_heavy_selected:
  veggies_g = total_bowl_weight × 0.30  // or 0.35
  rice_g = total_bowl_weight - protein_g - veggies_g

EXAMPLE (500g bowl, 80g protein, veg-heavy):
- protein_g = 80g (STILL fixed)
- veggies_g = 500 × 0.30 = 150g (increased)
- rice_g = 500 - 80 - 150 = 270g (decreased)
```

### 6. What NOT to Do (Common Errors)

❌ **DO NOT** let rice/veggies input change protein grams  
❌ **DO NOT** auto-scale protein based on bowl size selection  
❌ **DO NOT** tie protein tier directly to bowl size  
❌ **DO NOT** allow user to manually adjust protein after tier is calculated  
❌ **DO NOT** recalculate protein when switching veg-heavy mode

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

#### Current Issues to Fix:

1. ❌ User can freely adjust all components simultaneously
2. ❌ Bowl size drives protein amount (backwards)
3. ❌ No validation preventing protein > bowl capacity
4. ❌ Tier thresholds don't match menu pricing (0-24g / 25-45g / 46-999g)

#### Required Logic Flow:

```javascript
// STEP 1: User selects protein type
handleProteinTypeChange(proteinType) {
  // Just store the type
}

// STEP 2: User selects protein grams
handleProteinGramsChange(grams) {
  // Store protein grams (max 100g for custom meals)
  // Calculate tier: S (0-30g), M (31-60g), L (61-100g)
  // Calculate price from protein
  // Auto-suggest bowl sizes that can fit this protein
}

// STEP 3: User selects bowl size
handleBowlSizeChange(size) {
  // Validate: Does selected protein fit in this size?
  // Calculate remaining space: total_weight - protein_g
  // Auto-fill: 20% veggies, rest rice
}

// STEP 4: (Optional) User toggles veg-heavy
handleVegHeavyToggle(enabled) {
  // Keep protein_g fixed
  // If enabled: increase veggies to 30%, decrease rice
  // If disabled: reset to 20% veggies
}

// NEVER ALLOW:
// - Manual rice input that would squeeze out protein
// - Bowl size change that forces protein recalculation
// - Protein change after price is calculated (must restart)
```

### Validation Checkpoints

Before adding to cart, verify:

```javascript
function validateCustomMeal(meal) {
  const errors = [];
  
  // 1. Protein is set
  if (!meal.protein_g || meal.protein_g < 1) {
    errors.push("Protein must be selected");
  }
  
  // 2. Protein within tier limits
  if (meal.protein_g > 100) {
    errors.push("Maximum protein is 100g for custom meals");
  }
  
  // 3. Protein fits in selected bowl size
  const maxProteinForSize = {
    S: 120,
    M: 225,
    L: 350
  };
  
  if (meal.protein_g > maxProteinForSize[meal.bowl_size]) {
    errors.push(`${meal.protein_g}g protein doesn't fit in ${meal.bowl_size} bowl`);
  }
  
  // 4. Total weight matches selected size
  const expectedWeight = { S: 300, M: 500, L: 700 }[meal.bowl_size];
  const actualWeight = meal.protein_g + meal.rice_g + meal.veggies_g;
  
  if (Math.abs(actualWeight - expectedWeight) > 5) {
    errors.push("Bowl weight calculation error");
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
- ✅ Protein selected FIRST
- ✅ Tier calculated from protein (S: 0-30g, M: 31-60g, L: 61-100g)
- ✅ Bowl size DERIVED from protein
- ✅ Rice + veggies auto-filled
- ❌ Never tie tier to bowl size
- ❌ Never let bowl size drive protein

### Both Systems
- ✅ Protein is the anchor
- ✅ Carbs and veggies are the flex
- ✅ Total bowl weight is locked
- ✅ Veg-heavy reduces rice, not protein

---

## Revision History

- **v2.0** (Jan 9, 2026): Complete rewrite with protein-first logic, tier corrections
- **v1.x**: Legacy system (deprecated)

---

**For questions or clarifications, refer to this document first before making code changes.**
