# 🍸 Cocktail Scanner — Claude Code Build Spec

## Project Overview
A web app that uses the device camera (or photo upload) to scan bottles of liquor and spirits, identifies them using Claude's Vision API, and then generates cocktail recipes with step-by-step animated instructions. Designed to be beginner-friendly, visually rich, and mobile-responsive.

---

## Tech Stack
- **Frontend**: React (already scaffolded with create-react-app)
- **AI**: Anthropic Claude API (claude-3-5-sonnet) with vision capabilities
- **Styling**: Tailwind CSS + Framer Motion for animations
- **Icons**: Lucide React
- **Camera**: react-webcam
- **State**: React useState / useContext
- **Backend**: None required — all API calls from frontend (API key stored in .env)

---

## Environment Setup
Create a `.env` file in the project root:
```
REACT_APP_ANTHROPIC_API_KEY=your_key_here
```

Install dependencies:
```bash
npm install @anthropic-ai/sdk tailwindcss framer-motion lucide-react react-webcam
npx tailwindcss init -p
```

Configure `tailwind.config.js`:
```js
content: ["./src/**/*.{js,jsx,ts,tsx}"]
```

Add to `src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

---

## App Structure
```
src/
├── App.jsx                    # Main app with routing
├── index.css                  # Tailwind imports
├── components/
│   ├── Scanner.jsx            # Camera/photo upload UI
│   ├── BottleResult.jsx       # Identified bottle display
│   ├── CocktailList.jsx       # List of cocktails for scanned bottles
│   ├── CocktailDetail.jsx     # Full recipe with animations
│   ├── IngredientShelf.jsx    # Visual shelf of scanned bottles
│   └── CategoryFilter.jsx    # Filter by spirit type
├── services/
│   └── claudeService.js       # All Claude API calls
├── data/
│   └── cocktailDatabase.js    # 80+ classic cocktail recipes
└── hooks/
    └── useCamera.js           # Camera logic
```

---

## Core Features

### 1. Bottle Scanner (Scanner.jsx)
- Large camera viewfinder with capture button
- Option to upload a photo instead
- Nice animated scanning effect (pulsing border, scanning line animation)
- After capture: show loading spinner while Claude analyzes
- Display result in BottleResult component

### 2. Bottle Identification (claudeService.js)
Call Claude Vision API with the image. Prompt:
```
Analyze this image and identify any bottles of alcohol/spirits/liquor you see.
For each bottle, return a JSON array with:
- name: full brand and product name
- category: one of [whiskey, bourbon, scotch, rum, vodka, gin, tequila, mezcal, brandy, cognac, vermouth, amaro, bitters, liqueur, wine, champagne, beer, other]
- abv: estimated ABV percentage
- flavor_profile: array of 3-5 flavor descriptors
- origin: country of origin
- confidence: high/medium/low

Return ONLY valid JSON, no other text.
```

### 3. Ingredient Shelf (IngredientShelf.jsx)
- Visual display of all scanned bottles
- Bottles animate in with a slide-up effect
- Each bottle shows: name, category badge (color-coded), ABV
- Tap a bottle to see its cocktails
- "Clear Shelf" button to start over
- Persist shelf in localStorage

### 4. Cocktail Matching
When bottles are on the shelf, automatically find matching cocktails from the database where the user has ALL required ingredients.
Also show "Almost There" cocktails where they're missing just 1 ingredient.

### 5. Cocktail Detail (CocktailDetail.jsx)
Full recipe page with:
- Hero image (use a placeholder gradient if no image)
- Cocktail name, description, difficulty badge
- Ingredient list with amounts, animated in one by one
- Step-by-step instructions with:
  - Step number animation
  - Icon per step (shake 🥃, pour 🍶, garnish 🍋, stir 🥄, etc.)
  - Timer for steps that require waiting
- Serving suggestions
- "Make it Again" button
- Share button (copy recipe to clipboard)

---

## Cocktail Database (data/cocktailDatabase.js)
Include these 80+ cocktails organized by category. Each cocktail object:
```js
{
  id: "old-fashioned",
  name: "Old Fashioned",
  category: "whiskey",
  difficulty: "easy", // easy / medium / hard
  glass: "rocks",
  garnish: "Orange peel, cherry",
  description: "A timeless classic that lets the whiskey shine",
  ingredients: [
    { name: "bourbon", amount: "2 oz", required: true },
    { name: "simple syrup", amount: "0.25 oz", required: true },
    { name: "angostura bitters", amount: "2 dashes", required: true },
    { name: "ice", amount: "1 large cube", required: true },
  ],
  steps: [
    { instruction: "Add syrup and bitters to a rocks glass", icon: "pour", duration: null },
    { instruction: "Add bourbon and stir gently", icon: "stir", duration: 10 },
    { instruction: "Add a large ice cube", icon: "ice", duration: null },
    { instruction: "Express orange peel over the glass", icon: "garnish", duration: null },
    { instruction: "Garnish with the peel and a cherry", icon: "garnish", duration: null },
  ],
  spirit_base: ["bourbon"],
  tags: ["classic", "stirred", "spirit-forward"],
  flavor: ["sweet", "bitter", "oaky", "smooth"],
}
```

Include at minimum these cocktails:
**Whiskey/Bourbon**: Old Fashioned, Manhattan, Whiskey Sour, Boulevardier, Paper Plane, Gold Rush, Toronto, Penicillin
**Scotch**: Rob Roy, Blood and Sand, Rusty Nail
**Rum**: Daiquiri, Mojito, Dark and Stormy, Mai Tai, Jungle Bird, Between the Sheets, Painkiller
**Vodka**: Moscow Mule, Espresso Martini, Cosmopolitan, Vodka Tonic, Black Russian, White Russian
**Gin**: Negroni, Martini, Tom Collins, Gimlet, Last Word, Aviation, Bee's Knees, French 75
**Tequila/Mezcal**: Margarita, Paloma, Tommy's Margarita, Tequila Sunrise, Oaxacan Old Fashioned, Naked and Famous
**Brandy/Cognac**: Sidecar, Stinger, Vieux Carré, Brandy Alexander
**Amaro/Vermouth**: Spritz, Americano, Bamboo
**Champagne/Wine**: Kir Royale, Bellini, Mimosa, French 75
**Classic Shots**: B-52, Tequila Shot setup

---

## UI Design

### Color Palette
- Background: Deep navy `#0F1B2D`
- Card background: `#1A2B42`
- Accent gold: `#D4A853`
- Accent teal: `#4ECDC4`
- Text primary: `#F0EAD6`
- Text secondary: `#8899AA`
- Category colors:
  - whiskey/bourbon: `#C17F3A` (amber)
  - gin: `#4A90D9` (blue)
  - rum: `#8B4513` (brown)
  - vodka: `#E8E8E8` (silver)
  - tequila: `#78C43B` (green)
  - mezcal: `#9B59B6` (purple)
  - vermouth: `#E74C3C` (red)
  - bitters: `#F39C12` (orange)
  - liqueur: `#FF69B4` (pink)

### Typography
- Headings: Playfair Display (Google Font)
- Body: Inter

Add to `public/index.html`:
```html
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
```

### Animations (Framer Motion)
- Bottle scan: pulsing ring animation on camera border
- Scanning line: vertical line sweeping down over captured image
- Bottles appearing on shelf: staggered slide-up with fade
- Cocktail list: cards fan in from bottom
- Recipe steps: each step slides in as you scroll or tap "Next Step"
- Step timer: circular countdown animation

---

## Navigation / Layout
Simple single-page app with bottom navigation:
1. **Scanner** (camera icon) — Scan new bottles
2. **My Bar** (glass icon) — View your scanned bottles shelf
3. **Cocktails** (cocktail icon) — Browse all cocktails, filterable by spirit
4. **Favorites** (heart icon) — Saved cocktail recipes

---

## Claude Code: Step-by-Step Build Order

### Phase 1 (Day 1-2): Foundation
1. Install all dependencies
2. Set up Tailwind with the color palette above
3. Create App.jsx with bottom navigation
4. Build Scanner.jsx with camera capture + upload
5. Create claudeService.js with bottle identification function
6. Test: scan a bottle and get JSON back from Claude

### Phase 2 (Day 2-3): Data & Matching
7. Build cocktailDatabase.js with all 80+ cocktails
8. Create matching logic: given array of spirit names, find matching cocktails
9. Build IngredientShelf.jsx showing scanned bottles
10. Build CocktailList.jsx showing matched cocktails

### Phase 3 (Day 3-4): Recipe UI
11. Build CocktailDetail.jsx with full recipe display
12. Add step-by-step navigation with icons
13. Add step timers
14. Add Framer Motion animations throughout

### Phase 4 (Day 4-5): Polish
15. Add CategoryFilter.jsx and browse mode
16. Add Favorites functionality
17. Add "Almost There" cocktails (1 ingredient missing)
18. Mobile responsive polish
19. Loading states and error handling
20. Empty states with nice illustrations

---

## Error Handling
- If Claude can't identify a bottle: show "Couldn't identify this bottle — try again with better lighting"
- If no cocktails match: show "Add more bottles to unlock recipes"
- API errors: friendly toast notification
- No camera permission: show upload-only fallback

---

## Claude Code Instructions
When building this app:
- Use functional components with hooks only, no class components
- Keep each component under 200 lines — split if needed
- Use Tailwind exclusively for styling, no separate CSS files except index.css
- All Framer Motion animations should respect `prefers-reduced-motion`
- The app must work on mobile (iPhone Safari) — test all touch interactions
- Keep the Anthropic API key ONLY in .env and never hardcode it
- Add console.log statements during development but clean up before final
- When in doubt, make it look beautiful — this is a premium cocktail experience app