import { Category, OptionGroup, Product } from '../types';

/** DEMO DATA: replace names, prices and above all allergens with real ones. */

export const seedCategories: Category[] = [
  { id: 'kebabs', name: 'Kebabs' },
  { id: 'burgers', name: 'Burgers' },
  { id: 'wraps', name: 'Wraps' },
  { id: 'curries', name: 'Curries' },
  { id: 'biryani', name: 'Biryani' },
  { id: 'tandoori', name: 'Tandoori' },
  { id: 'starters', name: 'Starters' },
  { id: 'sides', name: 'Sides & rice' },
  { id: 'breads', name: 'Naan & breads' },
  { id: 'deals', name: 'Meal deals' },
  { id: 'kids', name: "Kids' meals" },
  { id: 'desserts', name: 'Desserts' },
  { id: 'drinks', name: 'Drinks' },
  { id: 'sauces', name: 'Sauces' },
];

const group = (
  id: string,
  name: string,
  min: number,
  max: number,
  options: [string, number][],
): OptionGroup => ({
  id,
  name,
  min,
  max,
  options: options.map(([n, price], i) => ({ id: `${id}-${i}`, name: n, price })),
});

const size = group('size', 'Size', 1, 1, [['Regular', 0], ['Large', 200]]);
const salad = group('salad', 'Salad', 0, 5, [
  ['Lettuce', 0], ['Onion', 0], ['Tomato', 0], ['Cucumber', 0], ['Red cabbage', 0],
]);
const sauce = group('sauce', 'Sauces', 0, 2, [
  ['Garlic mayo', 0], ['Chilli', 0], ['Mint yoghurt', 0], ['BBQ', 0],
]);
const extras = group('extras', 'Extras', 0, 4, [
  ['Cheese', 80], ['Jalapeños', 50], ['Extra meat', 250], ['Chips inside', 100],
]);
const meal = group('meal', 'Make it a meal', 0, 1, [['Add chips and a can', 300]]);
const heat = group('heat', 'Spice level', 1, 1, [['Mild', 0], ['Medium', 0], ['Hot', 0]]);
const protein = group('protein', 'Choose your filling', 1, 1, [
  ['Chicken', 0], ['Lamb', 150], ['Paneer', 0], ['Vegetable', 0],
]);
const can = group('can', 'Choose a drink', 1, 1, [
  ['Cola', 0], ['Lemonade', 0], ['Mango', 0], ['Water', 0],
]);

type Row = [
  category: string, name: string, description: string, price: number, art: Product['art'],
  dietary: string[], allergens: string[], groups: OptionGroup[],
];

const rows: Row[] = [
  ['kebabs', 'Bombay doner', 'Sliced lamb doner in warm naan with salad and your choice of sauce.', 795, 'doner', ['Halal'], ['Gluten', 'Milk'], [size, salad, sauce, extras, meal]],
  ['kebabs', 'Chicken shish', 'Chargrilled chicken breast marinated in yoghurt, garlic and lemon.', 895, 'skewer', ['Halal'], ['Gluten', 'Milk'], [size, salad, sauce, extras, meal]],
  ['kebabs', 'Seekh kebab', 'Two minced lamb skewers with green chilli and coriander.', 850, 'skewer', ['Halal', 'Spicy'], ['Gluten'], [size, salad, sauce, extras, meal]],
  ['burgers', 'Tandoori chicken burger', 'Tandoori chicken thigh, mint yoghurt and pickled onion.', 750, 'burger', ['Halal'], ['Gluten', 'Milk', 'Egg'], [salad, extras, meal]],
  ['burgers', 'Aloo tikki burger', 'Spiced potato patty with tamarind chutney.', 625, 'burger', ['Vegetarian'], ['Gluten', 'Mustard'], [salad, extras, meal]],
  ['wraps', 'Kathi roll', 'Flaky paratha rolled around your filling, onions and lime.', 725, 'wrap', ['Halal'], ['Gluten', 'Egg'], [protein, sauce, extras, meal]],
  ['curries', 'Butter chicken', 'Tandoori chicken in a tomato, butter and fenugreek sauce.', 1050, 'curry', ['Halal', 'Mild'], ['Milk', 'Nuts'], [heat]],
  ['curries', 'Lamb rogan josh', 'Slow-cooked lamb with Kashmiri chilli and whole spices.', 1150, 'stew', ['Halal', 'Spicy'], ['Milk'], [heat]],
  ['curries', 'Tarka dal', 'Yellow lentils finished with garlic and cumin.', 750, 'pan', ['Vegan'], ['Mustard'], [heat]],
  ['biryani', 'House biryani', 'Layered basmati, fried onions and saffron, served with raita.', 1095, 'rice', ['Halal'], ['Milk'], [protein, heat]],
  ['tandoori', 'Tandoori chicken', 'Half chicken on the bone from the clay oven.', 995, 'chicken', ['Halal'], ['Milk', 'Mustard'], [sauce]],
  ['tandoori', 'Paneer tikka', 'Paneer, peppers and onion, charred in the tandoor.', 895, 'paneer', ['Vegetarian'], ['Milk', 'Mustard'], [sauce]],
  ['starters', 'Lamb samosas', 'Three crisp pastries with mint chutney.', 450, 'samosa', ['Halal'], ['Gluten'], []],
  ['starters', 'Onion bhajis', 'Four bhajis with tamarind dip.', 395, 'onion', ['Vegan'], [], []],
  ['sides', 'Masala chips', 'Chips tossed in chaat masala and lime.', 375, 'fries', ['Vegan'], ['Mustard'], []],
  ['sides', 'Pilau rice', 'Basmati with cumin, clove and bay.', 325, 'rice', ['Vegan'], [], []],
  ['breads', 'Garlic naan', 'Brushed with garlic butter and coriander.', 325, 'naan', ['Vegetarian'], ['Gluten', 'Milk'], []],
  ['breads', 'Tandoori roti', 'Wholemeal flatbread.', 225, 'naan', ['Vegan'], ['Gluten'], []],
  ['deals', 'Kebab box for one', 'Doner, masala chips, one sauce and a can.', 1095, 'doner', ['Halal'], ['Gluten', 'Milk', 'Mustard'], [salad, { ...sauce, min: 1, max: 1 }, can]],
  ['kids', 'Mini chicken wrap', 'Plain grilled chicken wrap with chips.', 550, 'wrap', ['Halal', 'Mild'], ['Gluten'], [can]],
  ['desserts', 'Gulab jamun', 'Three warm milk dumplings in cardamom syrup.', 395, 'jamun', ['Vegetarian'], ['Gluten', 'Milk'], []],
  ['drinks', 'Mango lassi', 'Alphonso mango blended with yoghurt.', 350, 'mango', ['Vegetarian'], ['Milk'], []],
  ['drinks', 'Can of drink', '330ml, chilled.', 140, 'drink', ['Vegan'], [], [can]],
  ['sauces', 'Pot of sauce', 'A 2oz pot of house sauce.', 70, 'sauce', ['Vegetarian'], ['Milk', 'Egg'], [{ ...sauce, min: 1, max: 1 }]],
];

export const seedProducts: Product[] = rows.map(
  ([categoryId, name, description, price, art, dietary, allergens, groups], i) => ({
    id: `p${i + 1}`, categoryId, name, description, price, art, dietary, allergens, groups,
    soldOut: name === 'Paneer tikka',
    hidden: false,
  }),
);

export const ALLERGENS = [
  'Celery', 'Crustaceans', 'Egg', 'Fish', 'Gluten', 'Lupin', 'Milk',
  'Molluscs', 'Mustard', 'Nuts', 'Peanuts', 'Sesame', 'Soya', 'Sulphites',
];
export const DIETARY = ['Halal', 'Vegetarian', 'Vegan', 'Mild', 'Spicy'];
