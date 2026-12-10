/* ------------------------------------------------------------------
   EDIT THIS FILE to change the restaurant details, dishes and prices.
   Prices were copied from the menu photos on Black Gold's Google page
   in December 2026. Check them with the restaurant before going live.
------------------------------------------------------------------- */

const RESTAURANT = {
  name: "Black Gold",
  // false = design concept: shows a note in the footer, and WhatsApp asks who to send to.
  // true  = live site: orders and bookings go straight to the number below.
  live: false,
  whatsapp: "923311115676",
  phones: ["0331 1115676", "057 2377233"],
  address: "2nd, 4th and 5th floor, Mehria Mall & Residencia, Phase 4, Mehria Town, Attock",
  hours: "12:30 pm to midnight. Fridays from 2 pm.",
  // Table times in the booking form (24-hour clock), and the first table on Fridays
  slots: ["12:30", "14:00", "16:00", "18:00", "19:30", "21:00", "22:30"],
  fridayFrom: "14:00",
};

/* Dishes people can order on the page. group: grill | rice | west | sweet | drink
   made = the ingredients shown when a dish on the opening table is clicked, spices = the small bowls beside it.
   These are typical recipes, NOT the restaurant's own. Confirm them with the kitchen, because of allergies. */
const MENU = [
  { id: "karahi", name: "Chicken karahi", kind: "Mughlai and desi", price: 1099, group: "grill", img: "dish/karahi",
    made: "Chicken, tomatoes, green chilli, ginger, garlic, fresh coriander, red chilli and turmeric.",
    note: "Half. A full karahi is Rs 1,999", spices: ["tomato", "greens", "mirch", "haldi"] },
  { id: "mandi", name: "Dajaj mandi", kind: "Arabic", price: 2999, group: "grill", img: "dish/mandi",
    made: "Chicken, long-grain rice, fried onion, cardamom, cinnamon, cloves and star anise.",
    note: "Chicken. Mutton laham mandi is Rs 5,599", spices: ["elaichi", "darchini", "laung", "badiyan"] },
  { id: "adana", name: "Adana kabab", kind: "Turkish charcoal grill", price: 1499, group: "grill", img: "dish/seekh",
    made: "Minced beef, red chilli, coriander seed, cumin and salt, grilled over charcoal.",
    note: "Beef. Chicken Adana is Rs 1,199", spices: ["mirch", "dhania", "zeera"] },
  { id: "handi", name: "Mughlai chicken handi", price: 1450, group: "grill", img: "photo/butter", pos: "50% 45%", note: "One handi" },
  { id: "dal", name: "Dal Mehrani", price: 699, group: "grill", img: "dish/daal", note: "Vegetarian" },
  { id: "palak", name: "Palak paneer", price: 549, group: "grill", img: "dish/palak", note: "Vegetarian" },
  { id: "biryani", name: "Hyderabadi biryani", kind: "Variety of rice", price: 849, group: "rice", img: "dish/biryani",
    made: "Basmati rice, chicken, yogurt, onion, cardamom, star anise and cloves.",
    note: "Matka biryani is Rs 999", spices: ["yogurt", "elaichi", "badiyan", "laung"] },
  { id: "pulao", name: "Beef Bukhara pulao", price: 899, group: "rice", img: "dish/pulao", note: "One plate" },
  { id: "chowmein", name: "Vegetable chowmein", price: 849, group: "rice", img: "dish/chowmein", note: "With chicken, Rs 899" },
  { id: "cheesenaan", name: "Cheese naan", price: 450, group: "rice", img: "dish/paratha", note: "With chicken, Rs 499" },
  { id: "garlicnaan", name: "Garlic naan", price: 79, group: "rice", img: "photo/naan", pos: "60% 60%", note: "One piece" },
  { id: "steak", name: "Black pepper steak", kind: "Continental", price: 1699, group: "west", img: "dish/steak", note: "Chicken. Beef is Rs 2,199",
    made: "Chicken or beef, black pepper, salt and herbs, with fries.", spices: ["pepper", "salt", "oregano"] },
  { id: "penne", name: "Penne arrabiata", kind: "Continental", price: 849, group: "west", img: "dish/penne", note: "One plate",
    made: "Penne pasta, tomatoes, garlic, red chilli and herbs.", spices: ["tomato", "mirch", "oregano"] },
  { id: "pizza", name: "BG special Kababish pizza", short: "Kababish pizza", kind: "Fast food", price: 1599, group: "west", img: "dish/pizza", note: "Medium. Large is Rs 2,099",
    made: "Pizza dough, kabab, cheese, tomato sauce, red chilli and herbs.", spices: ["cheese", "sauce", "mirch", "oregano"] },
  { id: "zinger", name: "Zinger burger", price: 749, group: "west", img: "photo/zinger", pos: "50% 50%", note: "Crispy chicken" },
  { id: "fries", name: "Loaded fries", price: 999, group: "west", img: "photo/fries", pos: "50% 40%", note: "One bowl" },
  { id: "wings", name: "BG special wings", price: 799, group: "west", img: "photo/wings", pos: "50% 50%", note: "6 pieces" },
  { id: "kheer", name: "Shahi kheer", kind: "Sweet bar", price: 349, group: "sweet", img: "dish/kheer",
    made: "Milk, rice, sugar, cardamom and cinnamon.", note: "One bowl", spices: ["elaichi", "darchini"] },
  { id: "lava", name: "Molten lava cake", price: 499, group: "sweet", img: "photo/lava", pos: "40% 50%", note: "Served warm" },
  { id: "mint", name: "Mint lemonade", price: 399, group: "drink", img: "photo/mint", pos: "50% 45%",
    line: "Lemon, mint and a lot of ice.", note: "Tall glass", word: "minty" },
  { id: "mango", name: "Mango shake", price: 599, group: "drink", img: "photo/mango", pos: "50% 60%",
    line: "Thick, cold and bright yellow.", note: "Tall glass", word: "golden" },
  { id: "strawberry", name: "Strawberry shake", price: 599, group: "drink", img: "photo/strawberry", pos: "50% 60%",
    line: "With cream on top.", note: "Tall glass", word: "pink" },
  { id: "lemon", name: "Lemon lemonade", price: 299, group: "drink", img: "photo/lemon", pos: "50% 60%",
    line: "The simple one, and the one that goes with BBQ.", note: "Tall glass", word: "sharp" },
  { id: "cappuccino", name: "Cappuccino", price: 349, group: "drink", img: "photo/cappuccino", pos: "50% 50%",
    line: "To finish, or for a long hi-tea.", note: "Hot", word: "warm" },
];

const GROUPS = [
  ["grill", "Grill and desi"],
  ["rice", "Rice and naan"],
  ["west", "Continental"],
  ["sweet", "Sweets"],
  ["drink", "Drinks"],
];

const SPICES = {
  mirch: "Red chilli", zeera: "Cumin", dhania: "Coriander", haldi: "Turmeric", elaichi: "Cardamom",
  cheese: "Cheese", oregano: "Herbs", pepper: "Pepper", salt: "Salt", tomato: "Tomatoes", yogurt: "Yogurt", sauce: "Tomato sauce", greens: "Green chilli",
  badiyan: "Star anise", laung: "Cloves", javitri: "Mace", darchini: "Cinnamon",
};

/* Dishes on the opening table, in order. Each one needs kind, made and spices. */
const HERO = ["karahi", "mandi", "adana", "biryani", "kheer", "pizza", "steak", "penne"];
const SPOTLIGHT = HERO.length;
const SECONDS_PER_TURN = 50; // how fast the opening table rotates

const KITCHEN = [
  ["flame", "Desi karahi", "Chicken, mutton and green chilli karahi, half or full."],
  ["grill", "Turkish charcoal grill", "Urfa, Adana and cheese kababs over live coals."],
  ["mandi", "Arabic mandi", "Chicken or mutton on one big tray of rice."],
  ["steak", "Continental", "Twin, tarragon, mushroom and black pepper steaks, and pasta."],
  ["burger", "Fast food", "Pizza, smash burgers, zingers, paninis and loaded fries."],
  ["tandoor", "Tandoor", "Plain, roghani, garlic, kalonji and cheese naan."],
];

/* Top floor first, the way the lift shows it */
const FLOORS = [
  ["5", "Penthouse dining", "Rooftop tables at the top of Mehria Mall.", "roof"],
  ["4", "Hotel rooms", "Rooms two floors above the restaurant.", "hotel"],
  ["2", "Restaurant and Deewan-e-Khas", "The main hall, with its gold lattice and marble, and the Deewan-e-Khas dining room.", "room"],
];

/* Booking: the floors in the lift, top floor first, and their tables.
   The rooms and tables are DRAWINGS for this concept, not the real layout. Replace them with the restaurant's table plan.
   x, y = centre of the table on an 800 x 500 plan. seats = chairs. shape: round | square | rect | long (picked from seats if left out).
   whole: true = the whole room is booked as one. */
const AREAS = [
  { id: "roof", floor: "5", name: "Penthouse", where: "Penthouse, 5th floor", tables: [
    { n: 21, seats: 4, x: 150, y: 200, note: "by the railing" }, { n: 22, seats: 4, x: 320, y: 200, note: "by the railing" },
    { n: 23, seats: 6, x: 520, y: 200, note: "by the railing" }, { n: 24, seats: 2, x: 700, y: 205, note: "in the corner" },
    { n: 25, seats: 8, x: 170, y: 372 }, { n: 26, seats: 6, x: 400, y: 362 }, { n: 27, seats: 4, x: 620, y: 372 },
  ] },
  { id: "dk", floor: "2", name: "Deewan-e-Khas", where: "Deewan-e-Khas, 2nd floor", whole: true, tables: [
    { n: "Whole room", seats: 20, x: 400, y: 285, shape: "long", note: "a private room for family and groups" },
  ] },
  { id: "hall", floor: "2", name: "Main hall", where: "Main hall, 2nd floor", tables: [
    { n: 1, seats: 2, x: 95, y: 112, note: "by the window" }, { n: 2, seats: 2, x: 95, y: 205, note: "beside the jali screen" },
    { n: 3, seats: 2, x: 95, y: 298, note: "beside the jali screen" }, { n: 4, seats: 2, x: 95, y: 391, note: "beside the jali screen" },
    { n: 5, seats: 4, x: 270, y: 140, note: "by the window" }, { n: 6, seats: 4, x: 270, y: 310 },
    { n: 7, seats: 4, x: 420, y: 140, note: "by the window" }, { n: 8, seats: 4, x: 420, y: 310 },
    { n: 9, seats: 6, x: 600, y: 120, note: "by the window" }, { n: 10, seats: 6, x: 600, y: 262 },
    { n: 11, seats: 8, x: 645, y: 402, note: "the big round table" },
  ] },
];

/* The printed menu. Each page: [short name, picture on the facing page, [[heading, [[dish, price, second price?], ...], column names?], ...]] */
const BOOK = [
  ["Desi", "butter", [["Mughlai and desi", [
    ["Chicken karahi", 1099, 1999], ["Lahori chicken karahi", 1099, 1999], ["Chicken white karahi", 1299, 2199],
    ["Mutton karahi", 2300, 4199], ["Green chilli mutton karahi", 2300, 4199], ["Lahori mutton karahi", 2300, 4199],
    ["Beef tikka karahi, boneless", 2599], ["Mughlai chicken handi", 1450], ["Makhni chicken karahi", 1499],
    ["Chicken jalfrezi", 1449], ["Tawa malai chicken", 1399], ["Smoked tawa qeema", 1450],
    ["Dal Mehrani", 699], ["Mix vegetable", 499], ["Palak paneer", 549]], ["Half", "Full"]]]],
  ["BBQ", "grill", [["Desi BBQ", [
    ["Malai chicken boti", 1199], ["Chatkhara chicken boti", 1049], ["Darbari chicken boti, boneless", 1199],
    ["Green chicken boti, boneless", 1199], ["Shahi chicken malai kabab", 1099], ["Reshmi chicken seekh kabab, 6 pieces", 949],
    ["Pineapple chicken kabab", 1099], ["Beef seekh kabab", 1099], ["Fish tikka", 2099]]],
    ["BG special BBQ", [["Chicken angara namkeen", 1899], ["Chatkhara chicken angara, spicy", 1899]]]]],
  ["Turkish and platters", "tikka", [["Turkish charcoal grill", [
    ["Urfa chicken seekh kabab", 1199], ["Urfa beef kabab", 1449], ["Adana chicken kabab", 1199],
    ["Adana beef kabab", 1499], ["Turkish cheese kabab, chicken", 1249], ["Adana dajaj boti, boneless", 1299]]],
    ["BG platters", [["BG special platter, 6 to 8 people", 8999], ["Adana shish platter, 6 to 8 people", 7949],
      ["BG special platter, 4 people", 4599], ["BG special platter, 2 people", 2399]]]]],
  ["Mandi and naan", "mandi", [["Mandi", [["Dajaj mandi, chicken", 2999], ["Laham mandi, mutton", 5599]]],
    ["Tandoor", [["Plain naan", 40], ["Tandoori roti, per head", 60], ["Roghani naan", 79], ["Garlic naan", 79],
      ["Kalonji naan", 79], ["Cheese naan", 450], ["Chicken cheese naan", 499], ["Mixed naan basket, 4 people", 450]]]]],
  ["Rice and Chinese", "biryani0", [["Variety of rice", [
    ["Beef Bukhara pulao", 899], ["Hyderabadi biryani", 849], ["Matka biryani", 999], ["Egg fried rice", 599],
    ["Chicken fried rice", 649], ["Vegetable rice", 599]]],
    ["Chinese, with rice", [["Sweet and sour chicken", 1099], ["Chicken Manchurian", 1099], ["Chicken chilli dry", 1199],
      ["Beef chilli dry", 1399], ["Fish chilli dry", 1499], ["Chicken chowmein", 899], ["Vegetable chowmein", 849]]]]],
  ["Continental", "steak", [["Continental", [
    ["BG special twin steak", 1649, 2199], ["Tarragon steak", 1699, 2199], ["Mushroom steak", 1699, 2199],
    ["Black pepper steak", 1699, 2199], ["BG chicken Parmesan", 1499], ["Supreme chicken", 1199], ["Stuffed chicken lava", 1249],
    ["Fettuccine Alfredo", 899], ["Penne arrabiata", 849], ["Pesto green pasta", 1099], ["Fish and chips", 1599]], ["Chicken", "Beef"]]]],
  ["Fast food", "burger", [["Fast food", [
    ["BG special Kababish pizza", 1599, 2099], ["Mughlai pizza", 1449, 1999], ["Chicken tikka pizza", 1449, 1999],
    ["Fajita pizza", 1449, 1999], ["BBQ pizza", 1449, 1999], ["Stuffed chicken burger", 999], ["Beef smash burger", 1050],
    ["Zinger burger", 749], ["Grill chicken fillet burger", 949], ["Smoked beef burger", 949], ["BG special chicken panini", 799],
    ["Chicken jalapeño panini", 749], ["Club sandwich", 949]], ["Medium", "Large"]]]],
  ["Appetizers", "wings", [["Appetizers", [
    ["Chicken corn soup, winter", 299, 1199], ["Hot and sour soup, winter", 299, 1199], ["BG special soup, winter", 399, 1249],
    ["BG special wings, 6 pieces", 799], ["Buffalo wings, 6 pieces", 749], ["Stuffed chicken strips", 999],
    ["Spring chicken nachos", 999], ["Loaded fries", 999], ["Garlic mayo fries", 449], ["French fries", 299],
    ["Fish fingers and chips", 1399], ["Peri peri bites", 699]], ["Small", "Large"]]]],
  ["Sweets and hot drinks", "lava", [["Sweet bar", [
    ["Shahi kheer", 349], ["Shahi tukra", 399], ["Molten lava cake", 499], ["Fruit trifle", 349], ["Gajar or petha halwa, seasonal", 499]]],
    ["Hot beverages", [["Mix tea", 249], ["Green tea", 89], ["Black coffee", 299], ["Cappuccino", 349], ["Coffee latte", 399]]]]],
  ["Cold drinks", "mint", [["Shakes and juices", [
    ["Mango, vanilla, kulfa, Oreo, strawberry or pista shake", 599], ["ABC, mango or strawberry juice", 499]]],
    ["Coolers", [["Lemon lemonade", 299], ["Mint, peach or mango lemonade", 399], ["Lemon, mint, peach or mango margarita", 399],
      ["Lemon, mango or peach mojito", 699], ["Sweet or saltish lassi", 249], ["Soft drink, tin", 149], ["Soft drink, 1.5 litre", 250]]]]],
];
