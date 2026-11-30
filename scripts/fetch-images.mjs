// Downloads one freely-licensed photo per dish from Wikimedia Commons into
// client/public/images/<item-id>.jpg and writes client/public/images/CREDITS.md.
// Re-run any time; existing files are skipped unless --force is passed.
//
//   node scripts/fetch-images.mjs [--force]

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MENU } from '../client/src/data/menu.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, '..', 'client', 'public', 'images');
const FORCE = process.argv.includes('--force');
const UA = 'RestaurantMenuImageFetcher/1.0 (local dev script)';
fs.mkdirSync(OUT, { recursive: true });

// Better search terms than the display keyword where Commons naming differs.
const SEARCH = {
  'bangada-rawa-fry': 'rava fried fish',
  'bangada-naked-fry': 'fried mackerel',
  'bangada-tawa-fry': 'fish fry indian',
  'chicken-kabab': 'chicken kebab',
  'chicken-65': 'Chicken 65',
  'chicken-manchurian': 'chicken manchurian',
  'chicken-sukka-starter': 'chicken sukka',
  'chilli-chicken': 'chilli chicken',
  'chicken-pepper-dry': 'pepper chicken',
  'kalmi-kabab': 'tandoori chicken legs',
  'chicken-tandoori': 'tandoori chicken',
  'egg-omelette': 'masala omelette',
  'egg-bhurji': 'egg bhurji',
  'boiled-egg': 'boiled eggs',
  'mutton-masala': 'mutton curry',
  'mutton-makhanwala': 'mutton curry gravy',
  'mutton-sukka': 'mutton fry',
  'mutton-hyderabadi': 'mutton curry india',
  'mutton-kolhapuri': 'mutton curry spicy',
  'chicken-masala': 'chicken curry',
  'chicken-kolhapuri': 'chicken kolhapuri',
  'chicken-makhanwala': 'butter chicken',
  'chicken-hyderabadi': 'chicken curry india',
  'chicken-sukka': 'chicken sukka',
  'dal-fry': 'dal fry',
  'dal-tadka': 'dal tadka',
  'dal-kolhapuri': 'dal curry',
  'green-dal': 'palak dal',
  'egg-masala': 'egg curry',
  'egg-sukka': 'egg curry india',
  'egg-kolhapuri': 'egg curry',
  'egg-makhanwala': 'egg masala',
  'egg-keema-masala': 'egg bhurji',
  'mix-bhaji': 'mixed vegetable curry',
  'veg-masala': 'vegetable curry india',
  'veg-kolhapuri': 'veg kolhapuri',
  'veg-hyderabadi': 'mixed vegetable curry',
  'paneer-masala': 'paneer masala',
  'paneer-kolhapuri': 'paneer curry',
  'paneer-makhanwala': 'paneer butter masala',
  'paneer-matar': 'matar paneer',
  'paneer-hyderabadi': 'paneer curry',
  'kaju-paneer': 'kaju paneer',
  'kaju-masala': 'kaju masala',
  'kaju-kolhapuri': 'kaju curry',
  'kaju-makhanwala': 'kaju curry',
  'chicken-biryani': 'chicken biryani',
  'mutton-biryani': 'mutton biryani',
  'egg-biryani': 'egg biryani',
  'paneer-biryani': 'paneer biryani',
  'plain-rice': 'steamed white rice',
  'jeera-rice': 'jeera rice',
  'ghee-rice': 'ghee rice',
  'masala-rice': 'masala rice',
  'veg-fried-rice': 'vegetable fried rice',
  'egg-fried-rice': 'egg fried rice',
  'chicken-fried-rice': 'chicken fried rice',
  'jolada-rotti-kadak': 'jolada rotti',
  'jolada-rotti': 'jowar roti',
  'parotta': 'kerala parotta',
  'tandoori-roti': 'tandoori roti',
  'plain-naan': 'naan bread',
  'butter-naan': 'butter naan',
  'kulcha': 'kulcha',
  'butter-kulcha': 'amritsari kulcha',
};

async function commonsSearch(term) {
  const url = new URL('https://commons.wikimedia.org/w/api.php');
  url.search = new URLSearchParams({
    action: 'query', format: 'json', generator: 'search', gsrnamespace: '6', gsrlimit: '8',
    gsrsearch: `${term} filetype:bitmap`,
    prop: 'imageinfo', iiprop: 'url|extmetadata|size|mime', iiurlwidth: '640',
    iiextmetadatafilter: 'Artist|LicenseShortName|ImageDescription',
  }).toString();
  let res;
  for (let attempt = 0; attempt < 8; attempt++) {
    res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.status !== 429) break;
    const wait = 4000 * (attempt + 1);
    console.log(`  rate limited, waiting ${wait / 1000}s...`);
    await new Promise((r) => setTimeout(r, wait));
  }
  if (!res.ok) throw new Error(`Commons ${res.status}`);
  const data = await res.json();
  const pages = Object.values(data.query?.pages || {});
  return pages
    .map((p) => p.imageinfo?.[0])
    .filter((ii) => ii && /image\/(jpeg|png)/.test(ii.mime) && ii.width >= 480 && ii.height >= 320)
    .map((ii) => ({
      thumb: ii.thumburl, page: ii.descriptionurl,
      artist: (ii.extmetadata?.Artist?.value || 'Unknown').replace(/<[^>]+>/g, '').trim(),
      license: ii.extmetadata?.LicenseShortName?.value || 'see page',
    }));
}

const credits = [];
let ok = 0, skipped = 0, failed = 0;

for (const item of MENU) {
  const dest = path.join(OUT, `${item.id}.jpg`);
  if (fs.existsSync(dest) && !FORCE) { skipped++; continue; }
  const term = SEARCH[item.id] || item.img;
  try {
    const results = await commonsSearch(term);
    if (results.length === 0) throw new Error('no results');
    const pick = results[0];
    const img = await fetch(pick.thumb, { headers: { 'User-Agent': UA } });
    if (!img.ok) throw new Error(`download ${img.status}`);
    fs.writeFileSync(dest, Buffer.from(await img.arrayBuffer()));
    credits.push(`| ${item.name} | \`${item.id}.jpg\` | ${pick.artist} | ${pick.license} | ${pick.page} |`);
    ok++;
    console.log(`✓ ${item.id}  ←  ${term}`);
  } catch (err) {
    failed++;
    console.log(`✗ ${item.id}  (${term}): ${err.message}`);
  }
  await new Promise((r) => setTimeout(r, 2000)); // be polite to the API
}

const creditsFile = path.join(OUT, 'CREDITS.md');
const header = `# Photo credits\n\nDish photos below were fetched from Wikimedia Commons by scripts/fetch-images.mjs.\nEach is used under the license shown; keep this file if you keep the photos, and\nreplace them with your own restaurant photos before going live if you prefer.\n\n| Dish | File | Author | License | Source |\n|------|------|--------|---------|--------|\n`;
const existing = fs.existsSync(creditsFile) && !FORCE ? fs.readFileSync(creditsFile, 'utf8').split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| Dish') && !l.startsWith('|---')) : [];
fs.writeFileSync(creditsFile, header + [...existing, ...credits].join('\n') + '\n');

console.log(`\nDone: ${ok} downloaded, ${skipped} already present, ${failed} failed.`);
