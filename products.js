// FarmerCart Shared Product Catalog (Browser + Node.js compatible)
const fcRoot = typeof window !== 'undefined' ? window : globalThis;

fcRoot.CATEGORY_IMAGES = {
  Seed: 'images/seeds.svg',
  Fertilizer: 'images/fertilizer.svg',
  Pesticide: 'images/pesticides.svg',
  Fresh: 'images/fresh-crops.svg',
  Grocery: 'images/grocery.svg',
  Tools: 'images/tools.svg'
};

fcRoot.FARMER_DIRECTORY = [
  { farmer: 'Ram Singh', mobile: '9000000001', village: 'Greater Noida' },
  { farmer: 'Mohan Yadav', mobile: '9000000002', village: 'Dadri' },
  { farmer: 'Suresh Kumar', mobile: '9000000003', village: 'Jewar' },
  { farmer: 'Ramesh Patel', mobile: '9000000004', village: 'Sikandrabad' }
];

function fcMakeProduct(cat, item, idx) {
  const f = fcRoot.FARMER_DIRECTORY[idx % fcRoot.FARMER_DIRECTORY.length];
  const baseRatings = 180 + ((item.id * 73) % 2400);
  return {
    id: item.id,
    cat: cat,
    name: item.name,
    price: item.price,
    old: item.old,
    rating: item.rating || '4.5',
    reviews: baseRatings.toLocaleString('en-IN'),
    emoji: item.emoji,
    img: fcRoot.CATEGORY_IMAGES[cat] || 'images/seeds.svg',
    stock: item.stock || 'In Stock',
    desc: item.desc || '',
    tag: item.tag || '',
    seller: 'FarmerCart',
    farmer: item.farmer || f.farmer,
    mobile: item.mobile || f.mobile,
    phone: '9876543210',
    village: item.village || f.village
  };
}

const RAW_SEEDS = [
  {id:101,name:'Tomato Seeds - Hybrid (100g)',price:149,old:249,rating:'4.6',emoji:'🍅',stock:'In Stock',desc:'Hybrid, 90% germination, 60 days to fruit',tag:'BESTSELLER'},
  {id:102,name:'Wheat Seeds - HD 2967 (5kg)',price:349,old:499,rating:'4.7',emoji:'🌾',stock:'In Stock',desc:'Certified, heavy grain',tag:'BESTSELLER'},
  {id:103,name:'Paddy / Dhan Seeds (5kg)',price:399,old:599,rating:'4.5',emoji:'🌾',stock:'In Stock',desc:'High yield, long panicle',tag:''},
  {id:104,name:'Onion Seeds (500g)',price:199,old:299,rating:'4.4',emoji:'🧅',stock:'In Stock',desc:'Red onion, long lasting',tag:''},
  {id:105,name:'Green Chilli Seeds (100g)',price:129,old:199,rating:'4.5',emoji:'🌶️',stock:'In Stock',desc:'Spicy chilli, high yield',tag:''},
  {id:106,name:'Cauliflower Seeds (100g)',price:159,old:229,rating:'4.6',emoji:'🥦',stock:'In Stock',desc:'White cauliflower, large head',tag:''},
  {id:107,name:'Brinjal Seeds (100g)',price:119,old:179,rating:'4.4',emoji:'🍆',stock:'In Stock',desc:'Long brinjal variety',tag:''},
  {id:108,name:'Lady Finger Seeds (250g)',price:139,old:199,rating:'4.5',emoji:'🥒',stock:'In Stock',desc:'Soft bhindi, 45 days to harvest',tag:''},
  {id:109,name:'Cabbage Seeds (100g)',price:149,old:219,rating:'4.5',emoji:'🥬',stock:'In Stock',desc:'Tight cabbage heads',tag:'NEW'},
  {id:110,name:'Carrot Seeds (100g)',price:99,old:149,rating:'4.4',emoji:'🥕',stock:'In Stock',desc:'Red carrot, sweet',tag:'NEW'},
  {id:111,name:'Spinach Seeds (250g)',price:89,old:139,rating:'4.6',emoji:'🥬',stock:'In Stock',desc:'Green spinach, fast growth',tag:''},
  {id:112,name:'Coriander Seeds (500g)',price:129,old:189,rating:'4.7',emoji:'🌿',stock:'In Stock',desc:'Fragrant coriander',tag:'BESTSELLER'},
  {id:113,name:'Mustard Seeds (1kg)',price:179,old:249,rating:'4.5',emoji:'🌼',stock:'In Stock',desc:'Yellow mustard, high oil content',tag:''},
  {id:114,name:'Peas Seeds (500g)',price:159,old:229,rating:'4.4',emoji:'🫛',stock:'In Stock',desc:'Sweet garden peas',tag:''},
  {id:115,name:'Bottle Gourd Seeds (100g)',price:99,old:149,rating:'4.3',emoji:'🥒',stock:'In Stock',desc:'Long bottle gourd',tag:''},
  {id:116,name:'Bitter Gourd Seeds (100g)',price:119,old:179,rating:'4.4',emoji:'🥒',stock:'In Stock',desc:'High-yield bitter gourd',tag:''},
  {id:117,name:'Pumpkin Seeds (100g)',price:109,old:169,rating:'4.5',emoji:'🎃',stock:'In Stock',desc:'Large pumpkin variety',tag:''},
  {id:118,name:'Maize Seeds (2kg)',price:299,old:399,rating:'4.6',emoji:'🌽',stock:'In Stock',desc:'Hybrid maize, full cob grain',tag:'NEW'},
  {id:119,name:'Potato Seeds (10kg)',price:449,old:649,rating:'4.5',emoji:'🥔',stock:'In Stock',desc:'Disease-free potato seed',tag:''},
  {id:120,name:'Cucumber Seeds (100g)',price:119,old:179,rating:'4.6',emoji:'🥒',stock:'In Stock',desc:'Long crispy cucumber',tag:''},
  {id:121,name:'Ridge Gourd Seeds (100g)',price:129,old:189,rating:'4.5',emoji:'🥒',stock:'In Stock',desc:'Tender ridge gourd',tag:''},
  {id:122,name:'Radish Seeds (200g)',price:89,old:129,rating:'4.6',emoji:'🥕',stock:'In Stock',desc:'White radish, fast growth',tag:''},
  {id:123,name:'Beetroot Seeds (200g)',price:109,old:159,rating:'4.6',emoji:'🌱',stock:'In Stock',desc:'Deep red beetroot',tag:''},
  {id:124,name:'Turnip Seeds (200g)',price:99,old:149,rating:'4.5',emoji:'🥕',stock:'In Stock',desc:'Sweet turnip',tag:''},
  {id:125,name:'Capsicum Seeds (100g)',price:179,old:259,rating:'4.7',emoji:'🫑',stock:'In Stock',desc:'Thick-walled green capsicum',tag:'NEW'},
  {id:126,name:'Garlic Seeds (1kg)',price:299,old:429,rating:'4.6',emoji:'🧄',stock:'In Stock',desc:'Big garlic cloves',tag:''},
  {id:127,name:'Ginger Seeds (1kg)',price:249,old:349,rating:'4.6',emoji:'🌱',stock:'In Stock',desc:'Fresh ginger seed rhizomes',tag:''},
  {id:128,name:'Turmeric Seeds (1kg)',price:279,old:399,rating:'4.6',emoji:'🌱',stock:'In Stock',desc:'High curcumin turmeric',tag:''},
  {id:129,name:'Methi Seeds (500g)',price:79,old:129,rating:'4.7',emoji:'🌿',stock:'In Stock',desc:'Green methi, fast harvest',tag:''},
  {id:130,name:'Cumin Seeds (500g)',price:349,old:499,rating:'4.7',emoji:'🌿',stock:'In Stock',desc:'Fragrant jeera',tag:''},
  {id:131,name:'Fennel Seeds (500g)',price:199,old:299,rating:'4.5',emoji:'🌿',stock:'In Stock',desc:'Sweet fennel',tag:''},
  {id:132,name:'Ajwain Seeds (500g)',price:179,old:259,rating:'4.5',emoji:'🌿',stock:'In Stock',desc:'Desi ajwain',tag:''},
  {id:133,name:'Bajra Seeds (5kg)',price:299,old:429,rating:'4.5',emoji:'🌾',stock:'In Stock',desc:'Hybrid bajra',tag:''},
  {id:134,name:'Jowar Seeds (5kg)',price:279,old:399,rating:'4.5',emoji:'🌾',stock:'In Stock',desc:'Hybrid jowar',tag:''},
  {id:135,name:'Soybean Seeds (5kg)',price:549,old:799,rating:'4.6',emoji:'🫘',stock:'In Stock',desc:'High-protein soybean',tag:''},
  {id:136,name:'Groundnut Seeds (5kg)',price:599,old:849,rating:'4.7',emoji:'🥜',stock:'In Stock',desc:'Bold groundnut',tag:''},
  {id:137,name:'Sunflower Seeds (1kg)',price:349,old:499,rating:'4.6',emoji:'🌻',stock:'In Stock',desc:'Hybrid sunflower',tag:'NEW'},
  {id:138,name:'Cotton Seeds (2kg)',price:899,old:1299,rating:'4.8',emoji:'☁️',stock:'In Stock',desc:'High-yield cotton seeds',tag:'BESTSELLER'},
  {id:139,name:'Sugarcane Seeds (10kg)',price:799,old:1099,rating:'4.5',emoji:'🎋',stock:'In Stock',desc:'Sweet sugarcane setts',tag:''},
  {id:140,name:'Beans Seeds (500g)',price:179,old:259,rating:'4.5',emoji:'🫘',stock:'In Stock',desc:'Crisp green beans',tag:''},
  {id:141,name:'Okra Seeds Extra (500g)',price:149,old:219,rating:'4.6',emoji:'🥒',stock:'In Stock',desc:'Extra tender okra',tag:''},
  {id:142,name:'Watermelon Seeds (100g)',price:159,old:229,rating:'4.7',emoji:'🍉',stock:'In Stock',desc:'Sweet red watermelon',tag:'NEW'},
  {id:143,name:'Muskmelon Seeds (100g)',price:149,old:219,rating:'4.6',emoji:'🍈',stock:'In Stock',desc:'Aromatic muskmelon',tag:''},
  {id:144,name:'Papaya Seeds (100g)',price:199,old:299,rating:'4.7',emoji:'🧡',stock:'In Stock',desc:'Red lady papaya',tag:'NEW'},
  {id:145,name:'Barley Seeds (5kg)',price:329,old:479,rating:'4.5',emoji:'🌾',stock:'In Stock',desc:'Malting barley',tag:''},
  {id:146,name:'Oats Seeds (5kg)',price:399,old:549,rating:'4.6',emoji:'🌾',stock:'In Stock',desc:'Fodder oats',tag:''},
  {id:147,name:'Gram Seeds (5kg)',price:499,old:699,rating:'4.6',emoji:'🫘',stock:'In Stock',desc:'Desi chana',tag:''},
  {id:148,name:'Arhar Dal Seeds (2kg)',price:399,old:549,rating:'4.5',emoji:'🫘',stock:'In Stock',desc:'Red arhar',tag:''},
  {id:149,name:'Moong Dal Seeds (2kg)',price:349,old:499,rating:'4.6',emoji:'🫘',stock:'In Stock',desc:'Green moong',tag:''},
  {id:150,name:'Masoor Seeds (2kg)',price:329,old:469,rating:'4.5',emoji:'🫘',stock:'In Stock',desc:'Red masoor',tag:''}
];

const RAW_FERTILIZERS = [
  {id:201,name:'Urea Fertilizer - 45kg Bag',price:299,old:399,rating:'4.6',emoji:'🧪',stock:'In Stock',desc:'Fast growth, green crop',tag:'BESTSELLER'},
  {id:202,name:'DAP Fertilizer - 50kg Bag',price:1299,old:1599,rating:'4.8',emoji:'🧪',stock:'In Stock',desc:'Strong roots, ideal before sowing',tag:'BESTSELLER'},
  {id:203,name:'NPK 19:19:19 - 1kg',price:249,old:349,rating:'4.5',emoji:'🧪',stock:'In Stock',desc:'Balanced water-soluble fertilizer',tag:''},
  {id:204,name:'Potash - MOP 50kg',price:899,old:1099,rating:'4.4',emoji:'🧪',stock:'In Stock',desc:'Heavy grain, higher yield',tag:''},
  {id:205,name:'Zinc Sulphate - 5kg',price:349,old:449,rating:'4.5',emoji:'🧪',stock:'In Stock',desc:'Prevents yellowing leaves',tag:''},
  {id:206,name:'Super Phosphate - 50kg',price:499,old:649,rating:'4.4',emoji:'🧪',stock:'In Stock',desc:'Boosts flowering & root growth',tag:''},
  {id:207,name:'Vermicompost - 10kg Organic',price:299,old:399,rating:'4.7',emoji:'🌱',stock:'In Stock',desc:'Organic compost for soft soil',tag:'ORGANIC'},
  {id:208,name:'Gobar Khad - Organic 20kg',price:199,old:299,rating:'4.6',emoji:'🌱',stock:'In Stock',desc:'Natural compost for better taste',tag:'ORGANIC'},
  {id:209,name:'NPK 12:32:16 - 25kg',price:999,old:1299,rating:'4.6',emoji:'🧪',stock:'In Stock',desc:'Best for potato and onion',tag:'NEW'},
  {id:210,name:'Calcium Nitrate - 5kg',price:449,old:599,rating:'4.5',emoji:'🧪',stock:'In Stock',desc:'Prevents fruit cracking in tomato',tag:'NEW'},
  {id:211,name:'Magnesium Sulphate - 5kg',price:299,old:399,rating:'4.4',emoji:'🧪',stock:'In Stock',desc:'Keeps leaves lush green',tag:''},
  {id:212,name:'Boron - 1kg',price:199,old:279,rating:'4.3',emoji:'🧪',stock:'In Stock',desc:'Reduces flower and fruit drop',tag:''},
  {id:213,name:'Sulphur - 5kg',price:249,old:329,rating:'4.5',emoji:'🧪',stock:'In Stock',desc:'Great for mustard and onion',tag:''},
  {id:214,name:'Humic Acid - 1 Litre',price:349,old:479,rating:'4.6',emoji:'🧴',stock:'In Stock',desc:'Liquid booster for fast effect',tag:'NEW'},
  {id:215,name:'Seaweed Extract - 1 Litre',price:399,old:549,rating:'4.7',emoji:'🌊',stock:'In Stock',desc:'Natural plant growth promoter',tag:'ORGANIC'},
  {id:216,name:'Micronutrient Mix - 1kg',price:299,old:399,rating:'4.5',emoji:'🧪',stock:'In Stock',desc:'Covers key trace deficiencies',tag:''},
  {id:217,name:'Urea + DAP Combo',price:1499,old:1999,rating:'4.8',emoji:'🎁',stock:'In Stock',desc:'Combo offer, save ₹500',tag:'COMBO'},
  {id:218,name:'Organic Jeevamrut - 5 Litre',price:249,old:349,rating:'4.6',emoji:'🌱',stock:'In Stock',desc:'Traditional 100% organic liquid',tag:'ORGANIC'},
  {id:219,name:'NPK 20:20:0 - 25kg',price:899,old:1199,rating:'4.6',emoji:'🧪',stock:'In Stock',desc:'Best for wheat and paddy',tag:''},
  {id:220,name:'NPK 13:0:45 - 1kg',price:349,old:479,rating:'4.6',emoji:'🧪',stock:'In Stock',desc:'Improves fruit size & shine',tag:'NEW'},
  {id:221,name:'NPK 0:52:34 - 1kg',price:379,old:499,rating:'4.7',emoji:'🧪',stock:'In Stock',desc:'Promotes healthy flowering',tag:''},
  {id:222,name:'Ammonium Sulphate - 25kg',price:649,old:849,rating:'4.5',emoji:'🧪',stock:'In Stock',desc:'For paddy and wheat crops',tag:''},
  {id:223,name:'Urea Phosphate - 1kg',price:299,old:399,rating:'4.6',emoji:'🧪',stock:'In Stock',desc:'Fast nitrogen + phosphorus',tag:''},
  {id:224,name:'Iron Sulphate - 2kg',price:249,old:349,rating:'4.5',emoji:'🧪',stock:'In Stock',desc:'Fixes iron chlorosis in leaves',tag:''},
  {id:225,name:'Copper Sulphate - 1kg',price:329,old:449,rating:'4.5',emoji:'🧪',stock:'In Stock',desc:'Fungus control + nutrition',tag:''},
  {id:226,name:'Manganese Sulphate - 1kg',price:279,old:379,rating:'4.5',emoji:'🧪',stock:'In Stock',desc:'Supports healthy leaf growth',tag:''},
  {id:227,name:'Sulphur 90% - 5kg',price:399,old:549,rating:'4.6',emoji:'🧪',stock:'In Stock',desc:'Recommended for oilseeds',tag:''},
  {id:228,name:'Gypsum - 25kg',price:499,old:699,rating:'4.5',emoji:'🧪',stock:'In Stock',desc:'Softens soil, adds calcium',tag:''},
  {id:229,name:'Rock Phosphate - 25kg',price:599,old:799,rating:'4.5',emoji:'🧪',stock:'In Stock',desc:'Slow-release phosphorus',tag:'ORGANIC'},
  {id:230,name:'Poultry Manure - 10kg',price:349,old:479,rating:'4.6',emoji:'🐔',stock:'In Stock',desc:'High-nitrogen organic manure',tag:'ORGANIC'},
  {id:231,name:'Mustard Cake - 5kg',price:299,old:429,rating:'4.6',emoji:'🌿',stock:'In Stock',desc:'Organic nitrogen supplement',tag:'ORGANIC'},
  {id:232,name:'Karanj Cake - 5kg',price:329,old:449,rating:'4.5',emoji:'🌿',stock:'In Stock',desc:'Soil conditioner + pest repellent',tag:'ORGANIC'},
  {id:233,name:'Castor Cake - 5kg',price:349,old:479,rating:'4.5',emoji:'🌿',stock:'In Stock',desc:'Natural organic manure',tag:'ORGANIC'},
  {id:234,name:'Epsom Salt - 2kg',price:199,old:279,rating:'4.6',emoji:'🧂',stock:'In Stock',desc:'Magnesium boost for plants',tag:''},
  {id:235,name:'Foliar Spray - 1 Litre',price:499,old:699,rating:'4.7',emoji:'🧴',stock:'In Stock',desc:'Direct leaf nutrition spray',tag:'NEW'},
  {id:236,name:'Growth Promoter - 500ml',price:349,old:479,rating:'4.6',emoji:'🌱',stock:'In Stock',desc:'Supports vigorous vegetative growth',tag:''},
  {id:237,name:'Root Booster - 500ml',price:329,old:449,rating:'4.6',emoji:'🌱',stock:'In Stock',desc:'Builds strong root systems',tag:''},
  {id:238,name:'Flowering Booster - 500ml',price:399,old:549,rating:'4.7',emoji:'🌸',stock:'In Stock',desc:'Encourages heavy flowering',tag:'NEW'},
  {id:239,name:'Fruit Size Increaser - 500ml',price:449,old:599,rating:'4.6',emoji:'🍎',stock:'In Stock',desc:'Improves fruit size & weight',tag:''},
  {id:240,name:'Liquid Urea - 1 Litre',price:299,old:399,rating:'4.5',emoji:'🧴',stock:'In Stock',desc:'Concentrated liquid urea',tag:'NEW'},
  {id:241,name:'Nano DAP - 500ml',price:599,old:799,rating:'4.7',emoji:'🧴',stock:'In Stock',desc:'Modern liquid DAP formulation',tag:'NEW'},
  {id:242,name:'Nano Urea - 500ml',price:249,old:349,rating:'4.6',emoji:'🧴',stock:'In Stock',desc:'Compact bottle, easy to spray',tag:'NEW'},
  {id:243,name:'Compost - 20kg',price:499,old:699,rating:'4.6',emoji:'♻️',stock:'In Stock',desc:'Ready-to-use organic compost',tag:'ORGANIC'},
  {id:244,name:'City Compost - 10kg',price:299,old:429,rating:'4.5',emoji:'♻️',stock:'In Stock',desc:'Enriched organic compost',tag:'ORGANIC'},
  {id:245,name:'Trichoderma - 1kg',price:299,old:399,rating:'4.6',emoji:'🦠',stock:'In Stock',desc:'Bio-fungicide + soil health',tag:'ORGANIC'},
  {id:246,name:'Pseudomonas - 1kg',price:279,old:379,rating:'4.5',emoji:'🦠',stock:'In Stock',desc:'Protective bio-fertilizer',tag:'ORGANIC'},
  {id:247,name:'Mycorrhiza - 500g',price:449,old:599,rating:'4.7',emoji:'🦠',stock:'In Stock',desc:'Root nutrient-uptake booster',tag:'NEW'},
  {id:248,name:'Azotobacter Bio Fertilizer - 1kg',price:249,old:349,rating:'4.5',emoji:'🦠',stock:'In Stock',desc:'Natural nitrogen fixer',tag:'ORGANIC'},
  {id:249,name:'PSB Bio Fertilizer - 1kg',price:229,old:329,rating:'4.5',emoji:'🦠',stock:'In Stock',desc:'Phosphate-solubilizing bacteria',tag:'ORGANIC'},
  {id:250,name:'Rhizobium Culture - 1kg',price:199,old:299,rating:'4.6',emoji:'🦠',stock:'In Stock',desc:'Ideal for pulse crops',tag:'ORGANIC'}
];

const RAW_PESTICIDES = [
  {id:301,name:'Neem Oil Pesticide - 1 Litre',price:299,old:449,rating:'4.6',emoji:'🛡️',stock:'In Stock',desc:'100% Organic, works on common insects',tag:'ORGANIC'},
  {id:302,name:'Insecticide - Imidacloprid 500ml',price:499,old:699,rating:'4.5',emoji:'🛡️',stock:'In Stock',desc:'Controls caterpillars and aphids',tag:'BESTSELLER'},
  {id:303,name:'Fungicide - Saaf 500g',price:349,old:499,rating:'4.7',emoji:'🛡️',stock:'In Stock',desc:'Best for blight and fungal spots',tag:'BESTSELLER'},
  {id:304,name:'Herbicide - Weed Killer 1L',price:599,old:799,rating:'4.3',emoji:'🛡️',stock:'In Stock',desc:'Clears field weeds effectively',tag:''},
  {id:305,name:'Termite Killer - 1 Litre',price:399,old:549,rating:'4.4',emoji:'🛡️',stock:'In Stock',desc:'Complete termite protection',tag:''},
  {id:306,name:'Rat Killer - 500g',price:149,old:199,rating:'4.3',emoji:'🛡️',stock:'In Stock',desc:'Effective rodent control',tag:''},
  {id:307,name:'Mosquito / Fly Spray - 1L',price:249,old:349,rating:'4.5',emoji:'🛡️',stock:'In Stock',desc:'Suitable for farm & shed',tag:''},
  {id:308,name:'Bio Pesticide - Organic 1L',price:449,old:599,rating:'4.6',emoji:'🌿',stock:'In Stock',desc:'100% bio-based crop protection',tag:'ORGANIC'},
  {id:309,name:'Dimethoate 30% - 500ml',price:329,old:449,rating:'4.5',emoji:'🛡️',stock:'In Stock',desc:'Effective against aphids',tag:''},
  {id:310,name:'Acetamiprid - 250g',price:399,old:549,rating:'4.4',emoji:'🛡️',stock:'In Stock',desc:'Controls whitefly',tag:'NEW'},
  {id:311,name:'Chlorpyrifos - 1 Litre',price:499,old:649,rating:'4.5',emoji:'🛡️',stock:'In Stock',desc:'Termite and soil insect control',tag:''},
  {id:312,name:'Copper Oxychloride - 500g',price:299,old:399,rating:'4.6',emoji:'🛡️',stock:'In Stock',desc:'Trusted fungal protection',tag:''},
  {id:313,name:'Mancozeb - 500g',price:279,old:379,rating:'4.5',emoji:'🛡️',stock:'In Stock',desc:'Potato and tomato blight care',tag:''},
  {id:314,name:'Glyphosate - Weed Killer 1L',price:549,old:729,rating:'4.4',emoji:'🛡️',stock:'In Stock',desc:'Controls tough field weeds',tag:''},
  {id:317,name:'Neem + Saaf Combo',price:599,old:899,rating:'4.7',emoji:'🎁',stock:'In Stock',desc:'Combo offer, save ₹300',tag:'COMBO'},
  {id:318,name:'All in One Kit - 4 Medicines',price:999,old:1499,rating:'4.8',emoji:'🎁',stock:'In Stock',desc:'Neem + Insect + Fungus + Weed',tag:'COMBO'}
];

const RAW_FRESH = [
  {id:401,name:'Mango (Dussehri) - 1kg',price:60,old:99,rating:'4.6',emoji:'🥭',stock:'300 kg',desc:'Sweet Malihabad mango',tag:'BESTSELLER'},
  {id:402,name:'Tomato - 1kg',price:22,old:35,rating:'4.4',emoji:'🍅',stock:'150 kg',desc:'Red, fresh, harvested yesterday',tag:''},
  {id:403,name:'Potato - 1kg',price:18,old:28,rating:'4.5',emoji:'🥔',stock:'500 kg',desc:'Large table potatoes',tag:'BESTSELLER'},
  {id:404,name:'Onion - 1kg',price:25,old:40,rating:'4.3',emoji:'🧅',stock:'200 kg',desc:'Red onion, long shelf life',tag:''},
  {id:405,name:'Cauliflower - 1kg',price:30,old:45,rating:'4.4',emoji:'🥦',stock:'120 kg',desc:'Fresh white cauliflower',tag:''},
  {id:406,name:'Green Chilli - 1kg',price:40,old:55,rating:'4.2',emoji:'🌶️',stock:'80 kg',desc:'Fresh spicy green chilli',tag:''},
  {id:407,name:'Brinjal - 1kg',price:20,old:30,rating:'4.3',emoji:'🍆',stock:'90 kg',desc:'Farm-fresh brinjal',tag:''},
  {id:408,name:'Lady Finger - 1kg',price:28,old:40,rating:'4.4',emoji:'🥒',stock:'70 kg',desc:'Tender fresh bhindi',tag:''},
  {id:409,name:'Cabbage - 1kg',price:18,old:28,rating:'4.4',emoji:'🥬',stock:'100 kg',desc:'Tight green cabbage',tag:'NEW'},
  {id:410,name:'Carrot - 1kg',price:25,old:35,rating:'4.5',emoji:'🥕',stock:'80 kg',desc:'Sweet red carrot',tag:''},
  {id:411,name:'Spinach - 1kg',price:20,old:30,rating:'4.5',emoji:'🥬',stock:'60 kg',desc:'Fresh green spinach',tag:''},
  {id:412,name:'Coriander - 1 Bunch',price:15,old:25,rating:'4.6',emoji:'🌿',stock:'50 Bunch',desc:'Fragrant fresh coriander',tag:''},
  {id:413,name:'Peas - 1kg',price:45,old:65,rating:'4.4',emoji:'🫛',stock:'70 kg',desc:'Sweet green peas',tag:''},
  {id:414,name:'Bottle Gourd - 1pc',price:25,old:40,rating:'4.3',emoji:'🥒',stock:'40 pc',desc:'Fresh bottle gourd',tag:''},
  {id:415,name:'Bitter Gourd - 1kg',price:30,old:45,rating:'4.2',emoji:'🥒',stock:'50 kg',desc:'Fresh bitter gourd',tag:''},
  {id:416,name:'Pumpkin - 1kg',price:22,old:32,rating:'4.4',emoji:'🎃',stock:'80 kg',desc:'Sweet yellow pumpkin',tag:''},
  {id:417,name:'Garlic - 1kg',price:180,old:250,rating:'4.6',emoji:'🧄',stock:'40 kg',desc:'Strong desi garlic',tag:'NEW'},
  {id:418,name:'Ginger - 1kg',price:90,old:130,rating:'4.5',emoji:'🌱',stock:'50 kg',desc:'Fresh farm ginger',tag:''}
];

const RAW_GROCERY = [
  {id:501,name:'Atta - Whole Wheat 5kg',price:249,old:329,rating:'4.6',emoji:'🌾',stock:'In Stock',desc:'Soft roti, chakki ground',tag:'BESTSELLER'},
  {id:502,name:'Basmati Rice - 5kg',price:499,old:699,rating:'4.7',emoji:'🍚',stock:'In Stock',desc:'Long grain, fragrant rice',tag:'BESTSELLER'},
  {id:503,name:'Arhar Dal - 1kg',price:189,old:249,rating:'4.5',emoji:'🥘',stock:'In Stock',desc:'Yellow dal, cooks fast',tag:''},
  {id:504,name:'Mustard Oil - 1 Litre',price:199,old:259,rating:'4.6',emoji:'🫙',stock:'In Stock',desc:'Kacchi ghani pure mustard oil',tag:''},
  {id:505,name:'Chana Dal - 1kg',price:129,old:169,rating:'4.5',emoji:'🥘',stock:'In Stock',desc:'Desi chana dal',tag:''},
  {id:506,name:'Sugar - 2kg',price:99,old:129,rating:'4.5',emoji:'🍬',stock:'In Stock',desc:'Clean crystal sugar',tag:''},
  {id:507,name:'Tea Powder - 250g',price:149,old:199,rating:'4.6',emoji:'🍵',stock:'In Stock',desc:'Strong Assam tea',tag:''},
  {id:508,name:'Haldi + Masala Combo',price:299,old:399,rating:'4.7',emoji:'🧂',stock:'In Stock',desc:'Haldi, chilli & coriander combo',tag:'COMBO'},
  {id:509,name:'Atta - 10kg Family Pack',price:479,old:649,rating:'4.7',emoji:'🌾',stock:'In Stock',desc:'Big family value pack',tag:'COMBO'},
  {id:510,name:'Rice - Sona Masoori 5kg',price:399,old:549,rating:'4.6',emoji:'🍚',stock:'In Stock',desc:'Daily lightweight rice',tag:''},
  {id:511,name:'Moong Dal - 1kg',price:169,old:229,rating:'4.5',emoji:'🥘',stock:'In Stock',desc:'Split green moong dal',tag:''},
  {id:512,name:'Masoor Dal - 1kg',price:149,old:199,rating:'4.5',emoji:'🥘',stock:'In Stock',desc:'Red masoor dal',tag:''},
  {id:513,name:'Refined Oil - 1 Litre',price:149,old:189,rating:'4.4',emoji:'🫙',stock:'In Stock',desc:'Light daily cooking oil',tag:''},
  {id:514,name:'Ghee - Desi 500ml',price:349,old:449,rating:'4.8',emoji:'🧈',stock:'In Stock',desc:'Aromatic pure desi ghee',tag:'PREMIUM'},
  {id:518,name:'Monthly Combo - Atta+Rice+Dal+Oil',price:1199,old:1699,rating:'4.8',emoji:'🎁',stock:'In Stock',desc:'Monthly family combo, save ₹500',tag:'COMBO'}
];

const RAW_TOOLS = [
  {id:315,name:'Spray Pump - 16L Battery',price:2499,old:3499,rating:'4.6',emoji:'🧰',stock:'In Stock',desc:'Rechargeable battery sprayer',tag:'BESTSELLER'},
  {id:316,name:'Spray Pump - 16L Manual',price:1299,old:1799,rating:'4.5',emoji:'🧰',stock:'In Stock',desc:'Heavy-duty manual hand pump',tag:''},
  {id:601,name:'Garden Hand Trowel (Khurpi)',price:149,old:229,rating:'4.6',emoji:'🧰',stock:'In Stock',desc:'Steel blade with wooden handle',tag:'BESTSELLER'},
  {id:602,name:'Pruning Secateurs Cutter',price:299,old:449,rating:'4.7',emoji:'✂️',stock:'In Stock',desc:'Sharp pruning shear for branches',tag:'NEW'},
  {id:603,name:'2L Handheld Pressure Sprayer',price:249,old:349,rating:'4.5',emoji:'🧴',stock:'In Stock',desc:'Ideal for kitchen gardens',tag:''},
  {id:604,name:'Heavy Duty Sickle (Hansiya)',price:189,old:279,rating:'4.4',emoji:'🧰',stock:'In Stock',desc:'Forged steel harvesting sickle',tag:''}
];

fcRoot.ALL_PRODUCTS = [
  ...RAW_SEEDS.map((item, i) => fcMakeProduct('Seed', item, i)),
  ...RAW_FERTILIZERS.map((item, i) => fcMakeProduct('Fertilizer', item, i)),
  ...RAW_PESTICIDES.map((item, i) => fcMakeProduct('Pesticide', item, i)),
  ...RAW_FRESH.map((item, i) => fcMakeProduct('Fresh', item, i)),
  ...RAW_GROCERY.map((item, i) => fcMakeProduct('Grocery', item, i)),
  ...RAW_TOOLS.map((item, i) => fcMakeProduct('Tools', item, i))
];

fcRoot.FEATURED_DEAL_IDS = [101, 102, 201, 202, 207, 301, 303, 401, 402, 501, 502, 315];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    ALL_PRODUCTS: fcRoot.ALL_PRODUCTS,
    CATEGORY_IMAGES: fcRoot.CATEGORY_IMAGES,
    FARMER_DIRECTORY: fcRoot.FARMER_DIRECTORY,
    FEATURED_DEAL_IDS: fcRoot.FEATURED_DEAL_IDS
  };
}
