
Use this checklist before releasing new features or approving major content/data changes.

## How To Use
- Run technical QA first to confirm the build is stable and the feature works end to end.
- Run business QA next to confirm pricing, delivery promises, copy, and ordering details are correct for customers.
- Mark a release as ready only when every `Blocker` item is passed and any `Important` failures are explicitly accepted.

## Technical QA Checklist

### 1. Release Health
- `Blocker`: `npm run lint` passes.
- `Blocker`: `npm run build` passes.
- `Blocker`: App loads without blank screen, console crash, or broken route transitions.
- `Important`: No new browser console errors during core flows.
- `Important`: No broken image loops or layout collapse when images fail to load.

### 2. Route And Navigation Smoke Test
- `Blocker`: `/`, `/novapets-menu`, `/make-your-meal`, `/about`, `/food-tiffin`, `/help`, and `/contact` all load.
- `Important`: Navbar links go to the correct pages.
- `Important`: Footer, WhatsApp float, and back-to-top controls do not block primary actions.
- `Important`: `/cat-boarding` redirects cleanly to `/`.

### 3. Landing Page / Home
- `Blocker`: Featured bowls render from `NOVAPETS_MENU.json`, not stale hardcoded values.
- `Blocker`: First featured card is always `Classic Chicken & Rice Bowl`.
- `Important`: The other two featured cards are unique and rotate once per local day.
- `Important`: Featured prices match menu default-size pricing rules.
- `Important`: Featured links open the right category anchor on `/novapets-menu`.
- `Important`: Kitchen status and order counter render without crashing across refreshes.

### 4. Ready-Made Menu Flow
- `Blocker`: Every category section renders for available items.
- `Blocker`: Fish subgroups and veggie bowls render correctly.
- `Blocker`: Default size pricing matches `NOVAPETS_MENU.json`.
- `Important`: XS shows plain price only; non-XS shows original + promo price.
- `Important`: Item detail modal opens from card click.
- `Important`: Customization modal opens from `ADD`.
- `Important`: Missing images fall back gracefully instead of breaking the card.
- `Important`: Category sidebar and mobile category nav scroll to the correct section.

### 5. Menu Item Customization
- `Blocker`: Size changes update price correctly.
- `Blocker`: Quantity changes update total correctly.
- `Blocker`: Egg topper price and protein update correctly.
- `Important`: Egg count respects per-size maximum from menu data.
- `Important`: Fruit topper toggle changes total correctly.
- `Important`: Add-to-cart payload preserves item name, size, toppers, quantity, and per-unit price.

### 6. Custom Meal Builder Flow
- `Blocker`: User can build a valid meal and add it to cart.
- `Blocker`: Price updates correctly when protein, rice/base, vegetables, broth, or butter change.
- `Blocker`: Protein tier selection or classification maps to the expected price.
- `Important`: Meal summary updates live as inputs change.
- `Important`: Weight-basis note is visible and understandable in the meal summary.
- `Important`: Macro calculations update without `NaN`, negative values, or frozen UI.
- `Important`: Multi-protein selections behave correctly if enabled in the builder.

### 7. Cart Behavior
- `Blocker`: Added items appear in cart immediately.
- `Blocker`: Mixed carts with menu items and custom meals display correctly.
- `Blocker`: Line price = unit price x quantity for each item.
- `Blocker`: Promo discount applies only to non-XS items.
- `Important`: Total protein updates correctly for quantities above 1.
- `Important`: Removing an item updates totals immediately.
- `Important`: Cart badge/count matches actual cart quantity.
- `Important`: Empty cart state behaves correctly after removing all items.

### 8. Cart Persistence
- `Important`: Menu cart persists on refresh using `novapets-cart`.
- `Important`: Custom meal cart persists on refresh using `novapets-custom-cart`.
- `Important`: Old storage format migrates safely.
- `Important`: Expired carts are cleared after the 24-hour window.
- `Important`: Completing an order clears the active cart.

### 9. Checkout Modal And Validation
- `Blocker`: Order modal opens only when cart has items.
- `Blocker`: Name, address, and pincode validations block incomplete submission.
- `Blocker`: Pincode accepts only numeric characters and max 6 digits.
- `Blocker`: Non-Delhi pincodes are rejected with a clear error.
- `Important`: Lunch and dinner slot changes recalculate delivery window correctly.
- `Important`: South Delhi status message appears for eligible pincodes.

### 10. Delivery And Pricing Rules
- `Blocker`: Promo amount in checkout matches cart totals.
- `Blocker`: Delivery fee logic matches current code:
- South Delhi: free above `₹100`, else `₹60`.
- Outside South Delhi: free at `₹500+`, `₹60` under `₹200`, `₹40` from `₹200` to `₹499`.
- `Blocker`: Final payable amount = discounted food total + delivery fee.
- `Important`: Free-delivery notes appear when applicable.

### 11. WhatsApp Order Flow
- `Blocker`: Confirming checkout reaches WhatsApp preview.
- `Blocker`: WhatsApp link opens in a new tab/window.
- `Blocker`: Generated WhatsApp message includes:
- Customer name
- Address
- Pincode
- Delivery slot/window
- All cart items
- Toppers/customizations
- Total protein
- Promo line
- Delivery fee
- Final payable amount
- `Important`: Quantity > 1 is represented correctly in the message.
- `Important`: Fallback WhatsApp link works if the main button fails.

### 12. Responsive / Device QA
- `Important`: Core flows work on desktop width.
- `Important`: Core flows work on mobile width.
- `Important`: Cart sidebar, modals, and sticky sections are usable on smaller screens.
- `Important`: Buttons remain tappable and not hidden behind overlays.
- `Important`: Long names, descriptions, and addresses do not overflow badly.

## Business QA Checklist

### 1. Menu And Pricing Accuracy
- `Blocker`: Home featured bowls match current menu data.
- `Blocker`: Menu names, descriptions, and prices match the latest approved menu sheet/JSON.
- `Blocker`: Promo banner text matches actual promo behavior in the UI.
- `Blocker`: XS pricing is intentionally excluded from promo everywhere.
- `Important`: Tier or bowl pricing still matches expected margins and pricing policy.

### 2. Delivery Promise Accuracy
- `Blocker`: Delhi-only delivery rule is still correct for the business.
- `Blocker`: South Delhi vs non-South Delhi windows are still correct.
- `Blocker`: Delivery fee thresholds still match current operations policy.
- `Important`: Any copy promising `2hr delivery` is still operationally true.

### 3. Product / Nutrition Communication
- `Blocker`: Ingredient basis notes are clear and not misleading.
- `Important`: Claims like `Cooked Fresh`, `Never Frozen`, and `Cooked without onion, garlic, spices, oil, or salt` are still true operationally.
- `Important`: Protein and macro numbers shown to customers are directionally trustworthy for the current ingredient dataset.
- `Important`: Summary notes about raw vs cooked basis are acceptable from a customer-support standpoint.

### 4. Checkout And Order Operations
- `Blocker`: WhatsApp order message contains enough information for manual fulfillment without follow-up.
- `Blocker`: Customer address and delivery slot details are clear enough for dispatch.
- `Important`: Item naming in cart and WhatsApp matches what operations recognizes internally.
- `Important`: Quantity, toppers, and size details are easy for kitchen staff to interpret.

### 5. Customer Experience And Trust
- `Important`: No stale content, old offers, or mismatched hero messaging.
- `Important`: Contact/help content still reflects current support process.
- `Important`: Empty/error states feel understandable and not alarming.
- `Important`: New feature copy does not conflict with existing policies or delivery promises.

## Go / No-Go For New Features

Approve feature release only if all of the following are true:
- All `Blocker` checklist items pass.
- No pricing mismatch exists between UI and source data.
- No checkout, WhatsApp, or delivery-rule regression exists.
- At least one full end-to-end order has been tested for:
- Ready-made menu item flow
- Custom meal flow
- Business owner or operator has reviewed customer-facing copy, pricing, and delivery promises.

Do not release if any of the following happen:
- Build or lint fails.
- Final payable amount is incorrect in cart, modal, or WhatsApp message.
- Menu/home data is out of sync.
- Pincode validation or delivery fee logic is wrong.
- A customer can reach checkout with misleading product or pricing info.

## Recommended Regression Set For Every New Feature
- Home page smoke test
- Featured card sync test
- Menu browse and add-to-cart test
- Custom meal build and add-to-cart test
- Cart totals and promo test
- Delhi pincode checkout test
- Non-Delhi rejection test
- South Delhi delivery fee test
- Non-South Delhi delivery fee test
- WhatsApp message content review
- Mobile viewport pass
- Desktop viewport pass

## Notes For Future Features
- Treat `NOVAPETS_MENU.json`, promo logic, delivery rules, and WhatsApp message formatting as business-critical areas.
- Any new feature touching pricing, cart shape, checkout, or item data should trigger a full regression run, not only a local feature test.
- If a feature changes customer-facing claims, business must sign off on copy before release.
