// Menu transcribed from the Halli Mane Dhaba printed menu (4 pages).
// Prices in INR. `sizes` holds the available portions; items with no fixed
// price (e.g. fish "as per size") are marked `askPrice: true`.
//
// Images: each item has an `img` keyword used to pull a matching food photo.
// Drop your own photos into client/public/images/<id>.jpg and they will be
// used automatically instead.

export const CATEGORIES = [
  { id: 'seafood-starters', name: 'Sea Food Starters', emoji: '🐟' },
  { id: 'chicken-starters', name: 'Chicken Starters', emoji: '🍗' },
  { id: 'chicken-tandoori', name: 'Chicken Tandoori', emoji: '🔥' },
  { id: 'egg-starters', name: 'Egg Starters', emoji: '🥚' },
  { id: 'mutton', name: 'Mutton Dishes', emoji: '🍖' },
  { id: 'chicken', name: 'Chicken Dishes', emoji: '🍛' },
  { id: 'dal', name: 'Dal Dishes', emoji: '🥣' },
  { id: 'egg', name: 'Egg Dishes', emoji: '🍳' },
  { id: 'veg', name: 'Veg Dishes', emoji: '🥬' },
  { id: 'paneer', name: 'Paneer Dishes', emoji: '🧀' },
  { id: 'kaju', name: 'Kaju Dishes', emoji: '🌰' },
  { id: 'biryani', name: 'Biryani', emoji: '🍚' },
  { id: 'rice', name: 'Rice Items', emoji: '🍙' },
  { id: 'breads', name: 'Roti & Breads', emoji: '🫓' },
];

const VEG_CATEGORIES = ['dal', 'veg', 'paneer', 'kaju', 'rice', 'breads'];

const item = (id, category, name, sizes, img, extra = {}) => ({
  id,
  category,
  name,
  sizes, // [{ label, price }]
  img,
  veg: VEG_CATEGORIES.includes(category) && !/egg|chicken/i.test(name),
  ...extra,
});

const single = (price) => [{ label: 'Plate', price }];
const piece = (price) => [{ label: 'Piece', price }];
const phf = (plate, half, full) => [
  { label: 'Plate', price: plate },
  { label: 'Half', price: half },
  { label: 'Full', price: full },
];
const hf = (half, full) =>
  [half != null && { label: 'Half', price: half }, { label: 'Full', price: full }].filter(Boolean);

export const MENU = [
  // Sea food starters - priced by size at the counter
  item('bangada-rawa-fry', 'seafood-starters', 'Bangada Rawa Fry', [], 'fried fish rava', { askPrice: true, desc: 'Mackerel coated in semolina and shallow fried.' }),
  item('bangada-naked-fry', 'seafood-starters', 'Bangada Naked Fry', [], 'fried mackerel', { askPrice: true, desc: 'Mackerel marinated and pan fried without coating.' }),
  item('bangada-tawa-fry', 'seafood-starters', 'Bangada Tawa Fry', [], 'tawa fish fry', { askPrice: true, desc: 'Spiced mackerel fried on the tawa.' }),

  // Chicken starters
  item('chicken-kabab', 'chicken-starters', 'Chicken Kabab', single(120), 'chicken kebab', { desc: 'Juicy spiced chicken kababs.', popular: true }),
  item('chicken-65', 'chicken-starters', 'Chicken 65', single(150), 'chicken 65', { desc: 'Crispy, fiery South Indian fried chicken.', popular: true }),
  item('chicken-manchurian', 'chicken-starters', 'Chicken Manchurian', single(150), 'chicken manchurian', { desc: 'Indo-Chinese chicken in tangy sauce.' }),
  item('chicken-sukka-starter', 'chicken-starters', 'Chicken Sukka', single(150), 'chicken sukka', { desc: 'Dry roasted chicken with coconut and spices.' }),
  item('chilli-chicken', 'chicken-starters', 'Chilli Chicken', single(150), 'chilli chicken', { desc: 'Spicy chicken tossed with capsicum and chillies.' }),
  item('chicken-pepper-dry', 'chicken-starters', 'Chicken Pepper Dry', single(150), 'pepper chicken', { desc: 'Chicken tossed in crushed black pepper.' }),

  // Chicken tandoori
  item('kalmi-kabab', 'chicken-tandoori', 'Kalmi Kabab', single(100), 'kalmi kebab tandoori', { desc: 'Chicken drumsticks from the tandoor.' }),
  item('chicken-tandoori', 'chicken-tandoori', 'Chicken Tandoori', hf(250, 450), 'tandoori chicken', { desc: 'Classic char-grilled tandoori chicken.', popular: true }),

  // Egg starters
  item('egg-omelette', 'egg-starters', 'Egg Omelette', single(40), 'omelette', { desc: 'Fluffy masala omelette.' }),
  item('egg-bhurji', 'egg-starters', 'Egg Bhurji', single(40), 'egg bhurji', { desc: 'Spiced scrambled eggs, dhaba style.' }),
  item('boiled-egg', 'egg-starters', 'Boiled Egg', single(15), 'boiled egg', { desc: 'Simple boiled egg.' }),

  // Mutton dishes
  item('mutton-masala', 'mutton', 'Mutton Masala', phf(180, 350, 650), 'mutton curry', { desc: 'Slow-cooked mutton in rich masala gravy.', popular: true }),
  item('mutton-makhanwala', 'mutton', 'Mutton Makhanwala', phf(200, 370, 700), 'mutton butter curry', { desc: 'Mutton in creamy buttery tomato gravy.' }),
  item('mutton-sukka', 'mutton', 'Mutton Sukka', phf(200, 370, 700), 'mutton sukka', { desc: 'Dry mutton roast with coconut.' }),
  item('mutton-hyderabadi', 'mutton', 'Mutton Hyderabadi', phf(200, 370, 700), 'hyderabadi mutton', { desc: 'Mutton in aromatic Hyderabadi spices.' }),
  item('mutton-kolhapuri', 'mutton', 'Mutton Kolhapuri', phf(200, 370, 700), 'kolhapuri mutton', { desc: 'Fiery Kolhapuri-style mutton curry.' }),

  // Chicken dishes
  item('chicken-masala', 'chicken', 'Chicken Masala', phf(140, 280, 550), 'chicken masala curry', { desc: 'Home-style chicken curry.', popular: true }),
  item('chicken-kolhapuri', 'chicken', 'Chicken Kolhapuri', phf(150, 300, 550), 'kolhapuri chicken', { desc: 'Spicy red Kolhapuri chicken.' }),
  item('chicken-makhanwala', 'chicken', 'Chicken Makhanwala', phf(150, 300, 550), 'butter chicken', { desc: 'Butter chicken, dhaba style.' }),
  item('chicken-hyderabadi', 'chicken', 'Chicken Hyderabadi', phf(150, 300, 550), 'hyderabadi chicken', { desc: 'Chicken in Hyderabadi gravy.' }),
  item('chicken-sukka', 'chicken', 'Chicken Sukka', phf(150, 300, 550), 'chicken sukka roast', { desc: 'Dry chicken roast with coconut.' }),

  // Dal dishes
  item('dal-fry', 'dal', 'Dal Fry', phf(90, 180, 300), 'dal fry', { desc: 'Yellow lentils tempered with ghee.' }),
  item('dal-tadka', 'dal', 'Dal Tadka', phf(110, 200, 380), 'dal tadka', { desc: 'Lentils with a smoky garlic tadka.', popular: true }),
  item('dal-kolhapuri', 'dal', 'Dal Kolhapuri', phf(110, 200, 380), 'spicy dal', { desc: 'Dal with Kolhapuri spice.' }),
  item('green-dal', 'dal', 'Green Dal', phf(110, 200, 380), 'palak dal', { desc: 'Lentils cooked with greens.' }),

  // Egg dishes
  item('egg-masala', 'egg', 'Egg Masala', phf(100, 200, 340), 'egg curry', { desc: 'Boiled eggs in spicy masala gravy.' }),
  item('egg-sukka', 'egg', 'Egg Sukka', phf(110, 200, 350), 'egg sukka', { desc: 'Dry egg roast.' }),
  item('egg-kolhapuri', 'egg', 'Egg Kolhapuri', phf(110, 200, 350), 'egg kolhapuri', { desc: 'Eggs in fiery Kolhapuri gravy.' }),
  item('egg-makhanwala', 'egg', 'Egg Makhanwala', phf(110, 200, 350), 'egg butter masala', { desc: 'Eggs in buttery tomato gravy.' }),
  item('egg-keema-masala', 'egg', 'Egg Keema Masala', single(110), 'egg keema', { desc: 'Minced egg masala.' }),

  // Veg dishes
  item('mix-bhaji', 'veg', 'Mix Bhaji', single(100), 'mix veg bhaji', { desc: 'Mixed vegetable sabzi.' }),
  item('veg-masala', 'veg', 'Veg Masala', single(100), 'veg masala curry', { desc: 'Vegetables in masala gravy.' }),
  item('veg-kolhapuri', 'veg', 'Veg Kolhapuri', single(110), 'veg kolhapuri', { desc: 'Spicy Kolhapuri mixed veg.', popular: true }),
  item('veg-hyderabadi', 'veg', 'Veg Hyderabadi', single(110), 'veg hyderabadi', { desc: 'Vegetables in Hyderabadi gravy.' }),

  // Paneer dishes
  item('paneer-masala', 'paneer', 'Paneer Masala', single(130), 'paneer masala', { desc: 'Paneer in onion-tomato masala.' }),
  item('paneer-kolhapuri', 'paneer', 'Paneer Kolhapuri', single(140), 'paneer kolhapuri', { desc: 'Paneer in spicy Kolhapuri gravy.' }),
  item('paneer-makhanwala', 'paneer', 'Paneer Makhanwala', single(140), 'paneer butter masala', { desc: 'Paneer butter masala.', popular: true }),
  item('paneer-matar', 'paneer', 'Paneer Matar', single(140), 'matar paneer', { desc: 'Paneer and green peas curry.' }),
  item('paneer-hyderabadi', 'paneer', 'Paneer Hyderabadi', single(140), 'paneer hyderabadi', { desc: 'Paneer in Hyderabadi gravy.', priceNote: 'Price not printed on menu; set to 140, please confirm' }),
  item('kaju-paneer', 'paneer', 'Kaju Paneer', single(160), 'kaju paneer', { desc: 'Paneer with cashews in rich gravy.' }),

  // Kaju dishes
  item('kaju-masala', 'kaju', 'Kaju Masala', single(160), 'kaju masala curry', { desc: 'Cashew nut masala.' }),
  item('kaju-kolhapuri', 'kaju', 'Kaju Kolhapuri', single(170), 'kaju curry spicy', { desc: 'Cashews in Kolhapuri gravy.' }),
  item('kaju-makhanwala', 'kaju', 'Kaju Makhanwala', single(170), 'kaju butter masala', { desc: 'Cashews in buttery gravy.' }),

  // Biryani
  item('chicken-biryani', 'biryani', 'Chicken Biryani', hf(110, 140), 'chicken biryani', { desc: 'Fragrant dum chicken biryani.', popular: true }),
  item('mutton-biryani', 'biryani', 'Mutton Biryani', hf(140, 180), 'mutton biryani', { desc: 'Slow-cooked mutton biryani.', popular: true }),
  item('egg-biryani', 'biryani', 'Egg Biryani', hf(null, 110), 'egg biryani', { desc: 'Biryani with boiled eggs.' }),
  item('paneer-biryani', 'biryani', 'Paneer Biryani', hf(null, 110), 'paneer biryani', { desc: 'Veg biryani with paneer.' }),

  // Rice
  item('plain-rice', 'rice', 'Plain Rice', hf(30, 60), 'steamed rice', { desc: 'Steamed rice.' }),
  item('jeera-rice', 'rice', 'Jeera Rice', hf(70, 100), 'jeera rice', { desc: 'Cumin-tempered rice.' }),
  item('ghee-rice', 'rice', 'Ghee Rice', hf(70, 120), 'ghee rice', { desc: 'Rice cooked in ghee with spices.' }),
  item('masala-rice', 'rice', 'Masala Rice', hf(70, 100), 'masala rice', { desc: 'Spiced rice.' }),
  item('veg-fried-rice', 'rice', 'Veg Fried Rice', hf(null, 80), 'veg fried rice', { desc: 'Wok-tossed vegetable fried rice.' }),
  item('egg-fried-rice', 'rice', 'Egg Fried Rice', hf(null, 100), 'egg fried rice', { desc: 'Fried rice with egg.' }),
  item('chicken-fried-rice', 'rice', 'Chicken Fried Rice', hf(null, 120), 'chicken fried rice', { desc: 'Fried rice with chicken.' }),

  // Breads
  item('jolada-rotti-kadak', 'breads', 'Jolada Rotti (Kadak)', piece(10), 'jowar roti', { desc: 'Crisp jowar flatbread.' }),
  item('jolada-rotti', 'breads', 'Jolada Rotti', piece(10), 'jolada rotti', { desc: 'Soft jowar flatbread.' }),
  item('parotta', 'breads', 'Parotta', piece(15), 'parotta', { desc: 'Flaky layered parotta.' }),
  item('tandoori-roti', 'breads', 'Tandoori Roti', piece(20), 'tandoori roti', { desc: 'Whole wheat roti from the tandoor.' }),
  item('plain-naan', 'breads', 'Plain Naan', piece(25), 'naan', { desc: 'Soft tandoor naan.' }),
  item('butter-naan', 'breads', 'Butter Naan', piece(30), 'butter naan', { desc: 'Naan brushed with butter.', popular: true }),
  item('kulcha', 'breads', 'Kulcha', piece(25), 'kulcha', { desc: 'Leavened kulcha bread.' }),
  item('butter-kulcha', 'breads', 'Butter Kulcha', piece(30), 'butter kulcha', { desc: 'Kulcha with butter.' }),
];

export const RESTAURANT = {
  name: 'Halli Mane Dhaba',
  tagline: 'Authentic Family Restaurant & Dhaba',
  rating: 4.4,
  ratingCount: '1.2K',
  deliveryRating: 4.2,
  deliveryRatingCount: '3.4K',
  deliveryTime: '30-40 min',
  costForTwo: 400,
  cuisines: ['North Karnataka', 'Dhaba', 'Biryani', 'Tandoor'],
  area: 'Garag, Dharwad',
  address: 'Near Police Station, Bailhongal Road, Garag, Dharwad 581105',
  hours: '11am – 11pm (Today)', // update if your timings differ
  phone: '+91 81971 69878',
  // Photos shown beside the restaurant name (ids from the MENU list)
  heroPhotos: ['chicken-biryani', 'chicken-tandoori', 'paneer-makhanwala', 'butter-naan'],
  deliveryFee: 30,
  freeDeliveryAbove: 499,
  gstPercent: 5,
  packagingFee: 15,
};
