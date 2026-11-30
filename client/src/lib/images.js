// Image resolution order for a dish:
//   1. /images/<id>.jpg  (client/public/images; fetched by scripts/fetch-images.mjs
//      or replaced with your own restaurant photos)
//   2. an inline SVG placeholder with the category emoji
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export const localImage = (item) => `/images/${item.id}.jpg`;

export const placeholderImage = (emoji, seed = 'x') => {
  const hue = hash(seed) % 40 + 10; // warm oranges / browns
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='480' height='360'>
    <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
      <stop offset='0' stop-color='hsl(${hue},70%,35%)'/><stop offset='1' stop-color='hsl(${hue + 15},80%,20%)'/>
    </linearGradient></defs>
    <rect width='100%' height='100%' fill='url(#g)'/>
    <text x='50%' y='54%' font-size='140' text-anchor='middle' dominant-baseline='middle'>${emoji}</text>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
};
