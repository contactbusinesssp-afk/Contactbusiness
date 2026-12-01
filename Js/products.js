/* =========================================================================
   A.J PRODUCTS — Editable Product Catalog & Image Paths
   -------------------------------------------------------------------------
   1. TO CHANGE PRODUCT IMAGES:
      - Drop your .jpg, .png, or .webp photos into: images/products/
      - Update the `image` path below (e.g., 'images/products/pudina-kabab.jpg').
   2. TO SET EXACT PRICES:
      - Replace `null` with a number (e.g., '100g': 65, '250g': 150).
      - When left as `null`, the site shows "Best Direct Price — Ask on WhatsApp".
   ========================================================================= */

const WHATSAPP_NUMBER = '918197587737';
const DEFAULT_PRICE_LABEL = 'Best Direct Price — Ask on WhatsApp';
const PACK_SIZES = ['100g', '250g', '500g', '1kg', 'Wholesale Bulk'];

const PRODUCTS = [
  {
    id: 'pudina-kabab-powder',
    name: 'Pudina Kabab Powder',
    category: 'Kabab & Non-Veg Masalas',
    badge: 'Bestseller',
    image: 'images/products/pudina-kabab-powder.svg',
    accentHex: '#2E7D32',
    secondaryHex: '#E6A817',
    description: 'Aromatic mint-infused homemade kabab masala blend for crispy, flavorful starters. 100% natural, no artificial colors or preservatives.',
    ingredients: 'Sun-dried pudina (mint) leaves, roasted coriander, green & red chillies, ginger-garlic aromatics, black pepper, natural herbs & whole spices.',
    usageNotes: 'Mix 2–3 tbsp with chicken, paneer, or mushroom, a squeeze of lemon, and curd. Marinate 20 minutes and shallow-fry or deep-fry for crispy pudina kababs.',
    prices: { '100g': null, '250g': null, '500g': null, '1kg': null, 'Wholesale Bulk': null }
  },
  {
    id: 'fish-kabab-powder',
    name: 'Fish Kabab Powder',
    category: 'Kabab & Non-Veg Masalas',
    badge: 'Specialty',
    image: 'images/products/fish-kabab-powder.svg',
    accentHex: '#C8321E',
    secondaryHex: '#D89B5B',
    description: 'Authentic coastal-inspired homemade spice mix crafted for tender, crispy fish fry and tawa kababs.',
    ingredients: 'Byadagi & Guntur chillies, pure turmeric, roasted cumin, black pepper, curry leaf aromatics, fenugreek & coastal whole spices.',
    usageNotes: 'Coat cleaned fish fillets with paste made from Fish Kabab Powder, lemon juice, and a little oil. Rest 15 minutes and tawa-fry until golden crisp.',
    prices: { '100g': null, '250g': null, '500g': null, '1kg': null, 'Wholesale Bulk': null }
  },
  {
    id: 'signature-kabab-powder',
    name: 'Signature Kabab Powder',
    category: 'Kabab & Non-Veg Masalas',
    badge: 'Customer Favorite',
    image: 'images/products/signature-kabab-powder.svg',
    accentHex: '#B83A1E',
    secondaryHex: '#E6A817',
    description: 'Our crowd-favorite homemade kabab powder praised by Chikkaballapur customers for rich taste and balanced spice.',
    ingredients: 'Hand-selected red chillies, roasted garam spices, black pepper, cloves, cinnamon, coriander seeds & natural binders — zero synthetic red dye.',
    usageNotes: 'Ideal for crispy chicken kabab, gobi 65, and evening starters. Delivers authentic red-brown homemade crust without artificial food colors.',
    prices: { '100g': null, '250g': null, '500g': null, '1kg': null, 'Wholesale Bulk': null }
  },
  {
    id: 'pure-turmeric-powder',
    name: 'Pure Turmeric Powder (Haldi)',
    category: 'Everyday Spices',
    badge: '100% Natural',
    image: 'images/products/pure-turmeric-powder.svg',
    accentHex: '#E6A817',
    secondaryHex: '#B87333',
    description: 'Vibrant, finely ground chemical-free turmeric powder with natural aroma and color for daily cooking.',
    ingredients: '100% single-origin sun-dried whole turmeric fingers, cold-ground fresh with zero lead chromate, starch, or color additives.',
    usageNotes: 'Use half a teaspoon in daily dals, sambar, curries, marinades, or warm golden milk for rich earthy aroma and natural color.',
    prices: { '100g': null, '250g': null, '500g': null, '1kg': null, 'Wholesale Bulk': null }
  },
  {
    id: 'homemade-sambar-powder',
    name: 'Homemade Sambar Powder',
    category: 'Everyday Spices',
    badge: 'Daily Essential',
    image: 'images/products/homemade-sambar-powder.svg',
    accentHex: '#C66A1A',
    secondaryHex: '#E6A817',
    description: 'Traditional South Indian roasted spice blend for fragrant, homestyle sambar.',
    ingredients: 'Slow-roasted coriander seeds, Byadagi chillies, chana dal, toor dal, fenugreek, cumin, curry leaves, pure turmeric & hing.',
    usageNotes: 'Add 1.5–2 tbsp to cooked toor dal and vegetables with tamarind extract. Simmer 8 minutes and finish with mustard-curry leaf tadka.',
    prices: { '100g': null, '250g': null, '500g': null, '1kg': null, 'Wholesale Bulk': null }
  },
  {
    id: 'red-chilli-powder',
    name: 'Red Chilli Powder',
    category: 'Everyday Spices',
    badge: 'Pure & Fiery',
    image: 'images/products/red-chilli-powder.svg',
    accentHex: '#C8321E',
    secondaryHex: '#8E1D10',
    description: 'Bold, fiery, sun-dried red chilli powder ground fresh with zero artificial dyes.',
    ingredients: '100% stem-cleaned, sun-dried whole red chillies stone-fresh ground for natural crimson color and crisp heat.',
    usageNotes: 'Perfect for Karnataka curries, chutneys, pickles, fryums, and everyday tadkas where clean heat and natural colour matter.',
    prices: { '100g': null, '250g': null, '500g': null, '1kg': null, 'Wholesale Bulk': null }
  },
  {
    id: 'homemade-tea-powder',
    name: 'Homemade Tea Powder',
    category: 'Tea Powder',
    badge: 'Fresh Blend',
    image: 'images/products/homemade-tea-powder.svg',
    accentHex: '#6D4325',
    secondaryHex: '#D89B5B',
    description: 'Rich, strong, aromatic tea powder blend for a refreshing morning and evening cup.',
    ingredients: 'Selected strong CTC dust & aromatic leaf tea granules blended fresh for deep liquor color and energizing briskness.',
    usageNotes: 'Boil 1 tsp per cup in water with crushed ginger or cardamom if desired, add milk and simmer 2 minutes for a thick, kadak cup.',
    prices: { '100g': null, '250g': null, '500g': null, '1kg': null, 'Wholesale Bulk': null }
  },
  {
    id: 'assorted-bulk-packs',
    name: 'Assorted Homemade Masalas & Custom Bulk Packs',
    category: 'Wholesale & Bulk',
    badge: 'B2B / Retail',
    image: 'images/products/assorted-bulk-packs.svg',
    accentHex: '#B87333',
    secondaryHex: '#E6A817',
    description: 'Full range of homemade spice powders available in retail packs and custom wholesale quantities for hotels, caterers, and kirana stores.',
    ingredients: 'Complete A.J PRODUCTS range — custom-packed in 1kg, 5kg, 10kg, or retail-ready assortments with GST invoice.',
    usageNotes: 'Ideal for restaurants, catering kitchens, supermarkets, and family functions across Chikkaballapur, Bengaluru, and Karnataka.',
    prices: { '100g': null, '250g': null, '500g': null, '1kg': null, 'Wholesale Bulk': null }
  }
];

const CATEGORIES = ['All', 'Kabab & Non-Veg Masalas', 'Everyday Spices', 'Tea Powder', 'Wholesale & Bulk'];

const VERIFIED_REVIEWS = [
  {
    highlight: 'Best Kabab Powder in Chikkaballapur',
    quote: 'Their Signature and Pudina Kabab Powder give such an authentic homemade taste and crispiness without any artificial red color. Every guest at home asks where we bought the masala.',
    reviewer: 'Verified Google Reviewer',
    tag: 'Kabab Powder · Chikkaballapur'
  },
  {
    highlight: 'Fragrant Sambar & Fiery Red Chilli',
    quote: 'Freshly ground aroma hits you the moment you open the pack. The Homemade Sambar Powder and fiery Red Chilli Powder have completely replaced store-bought brands in our kitchen.',
    reviewer: 'Verified Local Customer',
    tag: 'Sambar & Chilli Powder'
  },
  {
    highlight: 'Pure Quality & Friendly Bill Discounts',
    quote: '100% natural chemical-free spices at very reasonable direct manufacturer prices. Athavulla and the staff are super friendly and always offer good bill discounts.',
    reviewer: 'Verified Google Reviewer',
    tag: 'Quality & Value'
  },
  {
    highlight: 'Strong Morning Tea & Pure Haldi',
    quote: 'The Homemade Tea Powder makes a strong, refreshing cup every morning, and the Pure Turmeric Powder has a deep natural yellow color with zero adulteration.',
    reviewer: 'Verified Regular Buyer',
    tag: 'Tea Powder & Haldi'
  },
  {
    highlight: 'Reliable Wholesale & Bulk Partner',
    quote: 'We source bulk kabab masala and everyday spices regularly from A.J PRODUCTS at C.M.C Market. Consistent freshness, timely packing, and proper GST billing.',
    reviewer: 'Verified Bulk Customer',
    tag: 'Wholesale Supply'
  },
  {
    highlight: 'Crispy Coastal-Style Fish Kabab',
    quote: 'Tried the Fish Kabab Powder for weekend tawa fry — balanced spice, fresh aroma, and zero chemical aftertaste. Truly worth the 4.9 star reputation.',
    reviewer: 'Verified Google Reviewer',
    tag: 'Fish Kabab Powder'
  }
];
