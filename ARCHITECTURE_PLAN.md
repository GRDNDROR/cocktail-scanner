# Cocktail Scanner — Architectural Review & Improvement Plan

**Date**: 2026-03-04 | **Version**: 0.2.0 Planning

---

## 1. Architecture Overview

### Current State
- React 19 SPA with 7 components, 85 cocktails, Tailwind + Framer Motion
- Direct browser-to-Claude API calls (security issue)
- All state in App.jsx (prop drilling)
- No tests, no TypeScript, no backend

### Proposed Architecture
```
src/
├── App.jsx                          # Shell: providers, layout, routing
├── context/
│   ├── BarContext.jsx                # Scanned bottles, persistence
│   ├── FavoritesContext.jsx          # Saved cocktails
│   ├── PreferencesContext.jsx        # Measurement units, settings
│   └── ToastContext.jsx              # Notification system
├── components/
│   ├── scanner/
│   │   ├── Scanner.jsx              # Camera/upload orchestrator
│   │   ├── MultiImageUploader.jsx   # Multi-file, validation, thumbnails
│   │   └── ScanPreview.jsx          # Image preview with retry/remove
│   ├── bottles/
│   │   ├── BottleResult.jsx         # Identified bottle card
│   │   └── IngredientShelf.jsx      # Visual shelf grid
│   ├── cocktails/
│   │   ├── CocktailList.jsx         # List/grid with tier badges
│   │   ├── CocktailCard.jsx         # Extracted card component
│   │   ├── CocktailDetail.jsx       # Full recipe view
│   │   ├── StepNavigator.jsx        # Step-by-step with timer
│   │   ├── IngredientList.jsx       # Ingredients with unit toggle
│   │   └── CategoryFilter.jsx       # Spirit + tier filter pills
│   ├── diy/
│   │   ├── DIYRecipeList.jsx        # Browse syrups, super juices, etc.
│   │   └── DIYRecipeDetail.jsx      # Step-by-step DIY instructions
│   └── shared/
│       ├── Toast.jsx                # Notification toast
│       ├── ErrorBoundary.jsx        # Error fallback
│       ├── MeasurementToggle.jsx    # oz/ml switch
│       ├── DifficultyBadge.jsx      # Tier + difficulty badge
│       ├── EmptyState.jsx           # Reusable empty state
│       └── BottomNav.jsx            # Extracted navigation
├── services/
│   ├── claudeService.js             # Claude API (via proxy)
│   └── imageService.js              # Validation, compression
├── data/
│   ├── index.js                     # Unified exports + search
│   ├── cocktailDatabase.js          # Original 85 classics
│   ├── expandedCocktails.js         # Competition + beginner + advanced
│   ├── diyRecipes.js                # Syrups, super juices, extracts
│   └── measurements.js              # Unit conversion
├── hooks/
│   ├── useCamera.js                 # Camera logic
│   ├── useLocalStorage.js           # Generic localStorage hook
│   └── useToast.js                  # Toast hook
└── utils/
    ├── categoryColors.js            # Single source: color maps
    └── imageValidation.js           # Format/size checks
```

---

## 2. Feature Priority Matrix

| # | Feature | Impact | Effort | Phase |
|---|---------|--------|--------|-------|
| 1 | Image upload validation (format, size, info display) | High | Low | **1** |
| 2 | Multi-image upload + re-upload ability | High | Medium | **1** |
| 3 | Measurement toggle (oz/ml) persistent | High | Low | **1** |
| 4 | State refactor → Context providers | Medium | Medium | **1** |
| 5 | Toast system (replace alert()) | Medium | Low | **1** |
| 6 | DIY recipes (syrups, super juices, extracts) | High | Medium | **2** |
| 7 | Expanded cocktail DB (competition, beginner, advanced) | High | Medium | **2** |
| 8 | Beginner/Advanced tier system | Medium | Low | **2** |
| 9 | Error boundary | Medium | Low | **2** |
| 10 | Component extraction (CocktailCard, StepNavigator, BottomNav) | Low | Medium | **3** |
| 11 | Tab transition animations | Low | Low | **3** |
| 12 | Accessibility audit (ARIA, focus management) | Medium | Medium | **3** |
| 13 | API proxy for security | Critical | Medium | **3** |
| 14 | Tests | Medium | High | **4** |

---

## 3. Specialist Agent Reports

### 3.1 UI Agent
- **Fix**: Extract `categoryColors` map (duplicated in 4 components) → `utils/categoryColors.js`
- **Fix**: `max-w-lg` limits tablet/desktop → use responsive `max-w-lg md:max-w-2xl lg:max-w-4xl`
- **Add**: Skeleton loading states for CocktailList and IngredientShelf
- **Add**: 5th tab "DIY" with Beaker icon, or nest under Cocktails
- **Add**: Category-colored accent bar on bottle cards (left edge)
- **Add**: Glass type silhouette SVGs for cocktail hero sections

### 3.2 UX Agent
- **Fix**: No onboarding → add first-launch overlay
- **Fix**: Single-shot scanning → multi-image gallery with batch analysis
- **Fix**: `alert()` for share → slide-up toast
- **Add**: `aria-label` on all buttons, `role="tablist"` on nav
- **Add**: Focus trap on CocktailDetail overlay
- **Add**: Confirmation dialog before "Clear All" shelf action
- **Add**: Measurement toggle in page header + inline in CocktailDetail

### 3.3 Frontend Agent
- **Refactor**: Move state from App.jsx to Context providers (BarContext, FavoritesContext, PreferencesContext)
- **Fix**: Zero image validation in useCamera.js → add format/size/dimension checks
- **Fix**: No debouncing on capture button → add debounce
- **Fix**: No retry on API 429 → add exponential backoff
- **Add**: `useLocalStorage` generic hook
- **Split**: cocktailDatabase.js (1,779 lines) → separate files by category

### 3.4 Backend Agent
- **Critical**: API key exposed via `anthropic-dangerous-direct-browser-access` header
- **Solution**: Cloudflare Worker or Vercel Edge Function as proxy
- **Add**: Cache Claude responses by image hash (localStorage, 7-day TTL)
- **Add**: Rate limiting (10 req/min per IP)
- **Add**: Service worker for offline static assets

### 3.5 Graphic Design Agent
- **Enhance**: Cocktail hero → add glass silhouette SVGs (rocks, coupe, highball, flute, mug)
- **Enhance**: Empty bar state → custom illustration with ghosted bottle outlines
- **Add**: DIY section visual identity: amber accent `#E8A848`, beaker/flask icons
- **Add**: Tier badges: green (beginner), gold (intermediate), red+flame (advanced)

### 3.6 Animation Agent
- **Add**: Multi-image gallery → spring scale-in thumbnails with shake-to-remove
- **Add**: Tab transitions → `AnimatePresence mode="wait"` fade-slide
- **Add**: Measurement toggle → vertical slide animation on number change
- **Add**: Toast → slide-up spring + shrinking progress bar
- **Add**: "Add to Bar" → bottle card flies toward My Bar tab icon
- **Add**: Timer completion → pulse glow + `navigator.vibrate(200)`

---

## 4. Implementation Phases

### Phase 1: Core Features (Scanner + Measurements)
1. Create `utils/imageValidation.js` — format, size, dimension checks
2. Create `MultiImageUploader.jsx` — up to 5 images, thumbnail strip, remove/retry
3. Update `claudeService.js` — accept image array, send as multi-image blocks
4. Create `data/measurements.js` — oz↔ml conversion with parseAmount/convertAmount
5. Create `context/PreferencesContext.jsx` — measureUnit persistence
6. Create `MeasurementToggle.jsx` — oz/ml pill switch component
7. Create `context/BarContext.jsx` + `FavoritesContext.jsx` — extract from App.jsx
8. Create `Toast.jsx` + `context/ToastContext.jsx` — replace all alert() calls
9. Extract `utils/categoryColors.js` — single source of truth

### Phase 2: Content Expansion
10. Create `data/diyRecipes.js` — 25 DIY recipes (syrups, super juices, extracts)
11. Create `data/expandedCocktails.js` — 50 new cocktails (competition, beginner, advanced)
12. Create `data/index.js` — unified database, search, tier filtering
13. Create `DIYRecipeList.jsx` + `DIYRecipeDetail.jsx`
14. Add tier field to all existing cocktails
15. Update CategoryFilter with tier toggle
16. Add 5th "DIY" tab to navigation

### Phase 3: Polish
17. Extract BottomNav, CocktailCard, StepNavigator components
18. Add tab transition animations
19. Add skeleton loading states
20. Accessibility audit (ARIA labels, focus management)
21. API proxy setup (Cloudflare Worker)
22. Error boundary

### Phase 4: Quality
23. Unit tests (matching logic, measurement conversion, image validation)
24. Component tests (Scanner flow, CocktailDetail navigation)
25. Optional: TypeScript migration

---

## 5. New Data Models

### Measurement Conversion
```js
// 1 oz = 29.5735 ml
// Only oz↔ml convert. "dash", "splash", "barspoon" pass through unchanged.
// ml rounds to nearest 5ml. oz rounds to nearest 0.25oz.
// Database always stores in oz. Conversion happens at render time.
```

### DIY Recipe Schema
```js
{
  id: 'simple-syrup',
  name: 'Simple Syrup',
  category: 'syrup',        // syrup | super-juice | extract | infusion | other
  difficulty: 'easy',
  tier: 'beginner',
  shelfLife: '2 weeks refrigerated',
  description: '...',
  ingredients: [{ name, amount, amountMl, required }],
  steps: [{ instruction, icon, duration }],
  tags: [],
  usedIn: ['old-fashioned', 'daiquiri'],  // links to cocktail IDs
}
```

### Competition Cocktail Extensions
```js
{
  // Standard cocktail fields plus:
  tier: 'competition',           // beginner | classic | advanced | competition
  source: 'World Class 2019',   // attribution
  prepRecipes: ['honey-syrup'], // links to DIY recipe IDs
  ingredients: [
    { name, amount, amountMl, required }  // dual measurements
  ]
}
```

### Tier Assignment Logic
```js
// Auto-assign based on difficulty + ingredient count + DIY requirements
// easy + ≤4 ingredients + no DIY = beginner
// hard OR DIY required OR 5+ ingredients = advanced
// Everything else = intermediate (classic)
```

---

## 6. Bottom Navigation (Updated)

| Tab | Icon | Content |
|-----|------|---------|
| Scanner | Camera | Scan bottles (multi-image) |
| My Bar | Wine | Scanned bottles + matched cocktails |
| Cocktails | GlassWater | Browse all, filter by category + tier |
| DIY | Beaker | Syrups, super juices, extracts, infusions |
| Favorites | Heart | Saved recipes (cocktails + DIY) |
