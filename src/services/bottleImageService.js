// Bottle image service
// Priority: 1. Local curated images  2. Wikidata/Wikipedia  3. Category fallback
// Local images are in /images/bottles/{slug}.png (transparent PNGs from TheCocktailDB)

import md5 from './md5';

const LOCAL_PATH = '/images/bottles';
const WIKIDATA_API = 'https://www.wikidata.org/w/api.php';
const WIKIPEDIA_API = 'https://en.wikipedia.org/w/api.php';

const imageCache = new Map();

// ─── Local image inventory ───────────────────────────────────────────────────
// All available local bottle images (filename without extension)
const LOCAL_IMAGES = new Set([
  '151-rum','absinthe','absolut','amaretto','anejo-rum','angostura','aperol',
  'apple-brandy','apricot-brandy','bacardi','baileys','banana-liqueur','beer',
  'black-sambuca','blackberry-brandy','blended-scotch','blended-whiskey',
  'bourbon','brandy','campari','chambord','champagne','chartreuse',
  'cherry-brandy','chocolate-liqueur','coconut-liqueur','coconut-rum',
  'coffee-brandy','coffee-liqueur','cognac','cointreau','cranberry-vodka',
  'creme-de-cacao','creme-de-cassis','creme-de-menthe','dark-rum','drambuie',
  'dry-vermouth','dubonnet','frangelico','galliano','gin','godiva','gold-rum',
  'grand-marnier','irish-whiskey','jack-daniels','jagermeister','johnnie-walker',
  'kahlua','light-rum','maraschino','mezcal','pisco','red-wine','rum',
  'sambuca','scotch','st-germain','sweet-vermouth','tequila','triple-sec',
  'vodka','whiskey',
]);

// Brand name keywords → local image slug
const BRAND_TO_LOCAL = {
  'absolut': 'absolut',
  'jack daniel': 'jack-daniels',
  'johnnie walker': 'johnnie-walker',
  'bacardi': 'bacardi',
  'baileys': 'baileys',
  'kahlua': 'kahlua',
  'kahlúa': 'kahlua',
  'campari': 'campari',
  'aperol': 'aperol',
  'cointreau': 'cointreau',
  'grand marnier': 'grand-marnier',
  'jagermeister': 'jagermeister',
  'jägermeister': 'jagermeister',
  'chartreuse': 'chartreuse',
  'st. germain': 'st-germain',
  'st germain': 'st-germain',
  'angostura': 'angostura',
  'chambord': 'chambord',
  'drambuie': 'drambuie',
  'frangelico': 'frangelico',
  'galliano': 'galliano',
  'godiva': 'godiva',
  'sambuca': 'sambuca',
  'dubonnet': 'dubonnet',
  'maraschino': 'maraschino',
  'pisco': 'pisco',
  'absinthe': 'absinthe',
  'fernet': 'amaretto', // closest we have
  'amaretto': 'amaretto',
  'disaronno': 'amaretto',
  'luxardo': 'maraschino',
  'grey goose': 'vodka',
  'belvedere': 'vodka',
  'ketel one': 'vodka',
  'smirnoff': 'vodka',
  'tito': 'vodka',
  'stolichnaya': 'vodka',
  'hendrick': 'gin',
  'tanqueray': 'gin',
  'bombay': 'gin',
  'beefeater': 'gin',
  'monkey 47': 'gin',
  'makers mark': 'bourbon',
  "maker's mark": 'bourbon',
  'woodford': 'bourbon',
  'buffalo trace': 'bourbon',
  'wild turkey': 'bourbon',
  'bulleit': 'bourbon',
  'knob creek': 'bourbon',
  'four roses': 'bourbon',
  'jim beam': 'bourbon',
  'evan williams': 'bourbon',
  'elijah craig': 'bourbon',
  'templeton': 'whiskey',
  'jameson': 'irish-whiskey',
  'tullamore': 'irish-whiskey',
  'bushmills': 'irish-whiskey',
  'redbreast': 'irish-whiskey',
  'milk & honey': 'whiskey',
  'milk and honey': 'whiskey',
  'glenfiddich': 'scotch',
  'glenlivet': 'scotch',
  'macallan': 'scotch',
  'laphroaig': 'scotch',
  'lagavulin': 'scotch',
  'highland park': 'scotch',
  'balvenie': 'scotch',
  'oban': 'scotch',
  'talisker': 'scotch',
  'captain morgan': 'rum',
  'havana club': 'rum',
  'mount gay': 'rum',
  'appleton': 'rum',
  'diplomatico': 'rum',
  'plantation': 'rum',
  'don julio': 'tequila',
  'patron': 'tequila',
  'jose cuervo': 'tequila',
  'casamigos': 'tequila',
  'espolon': 'tequila',
  'herradura': 'tequila',
  'del maguey': 'mezcal',
  'illegal mezcal': 'mezcal',
  'hennessy': 'cognac',
  'remy martin': 'cognac',
  'courvoisier': 'cognac',
  'carpano': 'sweet-vermouth',
  'dolin': 'dry-vermouth',
  'noilly prat': 'dry-vermouth',
  'martini rosso': 'sweet-vermouth',
  'lillet': 'dry-vermouth',
  'punt e mes': 'sweet-vermouth',
};

// Category → local image slug
const CATEGORY_TO_LOCAL = {
  whiskey: 'whiskey', bourbon: 'bourbon', scotch: 'scotch',
  gin: 'gin', rum: 'rum', vodka: 'vodka',
  tequila: 'tequila', mezcal: 'mezcal',
  brandy: 'brandy', cognac: 'cognac',
  vermouth: 'sweet-vermouth', amaro: 'amaretto',
  bitters: 'angostura', liqueur: 'triple-sec',
  wine: 'red-wine', champagne: 'champagne', beer: 'beer',
};

// ─── Local image lookup ──────────────────────────────────────────────────────

function findLocalImage(bottle) {
  const name = (bottle.name || '').toLowerCase();
  const category = (bottle.category || '').toLowerCase();

  // 1. Try exact brand match
  for (const [keyword, slug] of Object.entries(BRAND_TO_LOCAL)) {
    if (name.includes(keyword)) {
      return `${LOCAL_PATH}/${slug}.png`;
    }
  }

  // 2. Try slugifying the bottle name directly
  const nameSlug = name.replace(/['']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (LOCAL_IMAGES.has(nameSlug)) {
    return `${LOCAL_PATH}/${nameSlug}.png`;
  }

  // 3. Try category
  const catSlug = CATEGORY_TO_LOCAL[category];
  if (catSlug && LOCAL_IMAGES.has(catSlug)) {
    return `${LOCAL_PATH}/${catSlug}.png`;
  }

  return null;
}

// ─── Category image (for group headers) ──────────────────────────────────────

export function getCategoryImageUrl(category) {
  const slug = CATEGORY_TO_LOCAL[category];
  if (slug && LOCAL_IMAGES.has(slug)) {
    return `${LOCAL_PATH}/${slug}.png`;
  }
  return null;
}

// ─── Wikidata search (for brands not in local inventory) ─────────────────────

function wikimediaThumbUrl(filename, width = 400) {
  const safe = filename.replace(/ /g, '_');
  const hash = md5(safe);
  const ext = safe.split('.').pop().toLowerCase();
  const suffix = (ext === 'svg') ? '.png' : (ext === 'tif' || ext === 'tiff') ? '.jpg' : '';
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${hash[0]}/${hash.substring(0,2)}/${safe}/${width}px-${safe}${suffix}`;
}

async function fetchJson(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

async function searchWikidata(bottleName, category) {
  const queries = [bottleName, `${bottleName} ${category}`];
  for (const query of queries) {
    const data = await fetchJson(
      `${WIKIDATA_API}?action=wbsearchentities&search=${encodeURIComponent(query)}&language=en&format=json&origin=*`
    );
    if (!data?.search?.length) continue;

    for (const entity of data.search.slice(0, 3)) {
      const desc = (entity.description || '').toLowerCase();
      if (desc.includes('person') || desc.includes('village') || desc.includes('film')) continue;

      const claims = await fetchJson(
        `${WIKIDATA_API}?action=wbgetclaims&entity=${entity.id}&property=P18&format=json&origin=*`
      );
      const p18 = claims?.claims?.P18;
      if (!p18?.length) continue;

      let bestFile = null;
      for (const claim of p18) {
        const fname = claim.mainsnak?.datavalue?.value;
        if (!fname) continue;
        const lower = fname.toLowerCase();
        if (lower.includes('logo') || lower.includes('icon') || lower.includes('map')) continue;
        if (lower.includes('bottle') || lower.includes('product')) { bestFile = fname; break; }
        if (!bestFile) bestFile = fname;
      }
      if (bestFile) return wikimediaThumbUrl(bestFile, 400);
    }
  }
  return null;
}

async function searchWikipediaImages(bottleName, category) {
  const queries = [`${bottleName} ${category}`, bottleName];
  for (const query of queries) {
    const search = await fetchJson(
      `${WIKIPEDIA_API}?action=opensearch&search=${encodeURIComponent(query)}&limit=3&format=json&origin=*`
    );
    if (!search?.[1]?.length) continue;

    for (const title of search[1]) {
      const data = await fetchJson(
        `${WIKIPEDIA_API}?action=query&titles=${encodeURIComponent(title)}&prop=images&format=json&origin=*`
      );
      const pages = data?.query?.pages;
      if (!pages) continue;

      for (const page of Object.values(pages)) {
        const imgs = (page.images || [])
          .map(i => i.title.replace('File:', ''))
          .filter(f => {
            const l = f.toLowerCase();
            return !l.endsWith('.svg') && !l.includes('logo') && !l.includes('icon') &&
                   !l.includes('symbol') && !l.includes('ambox') && !l.includes('commons') &&
                   !l.includes('flag') && !l.includes('map') &&
                   (l.endsWith('.jpg') || l.endsWith('.jpeg') || l.endsWith('.png'));
          });

        const brand = bottleName.split(/\s+/)[0].toLowerCase();
        imgs.sort((a, b) => {
          const as = (a.toLowerCase().includes('bottle') ? 2 : 0) + (a.toLowerCase().includes(brand) ? 1 : 0);
          const bs = (b.toLowerCase().includes('bottle') ? 2 : 0) + (b.toLowerCase().includes(brand) ? 1 : 0);
          return bs - as;
        });

        if (imgs.length > 0) {
          const imgData = await fetchJson(
            `${WIKIPEDIA_API}?action=query&titles=File:${encodeURIComponent(imgs[0])}&prop=imageinfo&iiprop=url&iiurlwidth=400&format=json&origin=*`
          );
          const imgPages = imgData?.query?.pages;
          if (imgPages) {
            for (const p of Object.values(imgPages)) {
              if (p.imageinfo?.[0]?.thumburl) return p.imageinfo[0].thumburl;
            }
          }
        }
      }
    }
  }
  return null;
}

// ─── Main API ────────────────────────────────────────────────────────────────

export async function findBottleImage(bottle) {
  if (!bottle?.name) return null;

  const cacheKey = `${bottle.name}|${bottle.category}`;
  if (imageCache.has(cacheKey)) return imageCache.get(cacheKey);

  // 1. Local images (instant, reliable)
  const localUrl = findLocalImage(bottle);
  if (localUrl) {
    const result = { url: localUrl, source: 'local' };
    imageCache.set(cacheKey, result);
    return result;
  }

  // 2. Wikidata
  const wdImg = await searchWikidata(bottle.name.trim(), bottle.category || '');
  if (wdImg) {
    const result = { url: wdImg, source: 'wikidata' };
    imageCache.set(cacheKey, result);
    return result;
  }

  // 3. Wikipedia page images
  const wpImg = await searchWikipediaImages(bottle.name.trim(), bottle.category || '');
  if (wpImg) {
    const result = { url: wpImg, source: 'wikipedia' };
    imageCache.set(cacheKey, result);
    return result;
  }

  // 4. Category fallback
  const catUrl = getCategoryImageUrl(bottle.category);
  if (catUrl) {
    const result = { url: catUrl, source: 'category' };
    imageCache.set(cacheKey, result);
    return result;
  }

  imageCache.set(cacheKey, null);
  return null;
}

export function getBottleImageUrl(bottle) {
  if (!bottle) return null;
  const cacheKey = `${bottle.name}|${bottle.category}`;
  return imageCache.get(cacheKey) || null;
}
