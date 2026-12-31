import React from 'react';
import { Image } from 'react-native';
import { color } from '../theme';

const FOOD = {
  doner: require('../assets/food/doner.png'),
  skewer: require('../assets/food/skewer.png'),
  burger: require('../assets/food/burger.png'),
  wrap: require('../assets/food/wrap.png'),
  curry: require('../assets/food/curry.png'),
  stew: require('../assets/food/stew.png'),
  pan: require('../assets/food/pan.png'),
  rice: require('../assets/food/rice.png'),
  chicken: require('../assets/food/chicken.png'),
  paneer: require('../assets/food/paneer.png'),
  samosa: require('../assets/food/samosa.png'),
  onion: require('../assets/food/onion.png'),
  fries: require('../assets/food/fries.png'),
  naan: require('../assets/food/naan.png'),
  jamun: require('../assets/food/jamun.png'),
  mango: require('../assets/food/mango.png'),
  drink: require('../assets/food/drink.png'),
  sauce: require('../assets/food/sauce.png'),
  plate: require('../assets/food/plate.png'),
  scooter: require('../assets/food/scooter.png'),
  chef: require('../assets/food/chef.png'),
};
export type Art = keyof typeof FOOD;

/** Pictures the owner can pick for a product. */
export const PRODUCT_ART = (Object.keys(FOOD) as Art[]).filter(a => a !== 'scooter' && a !== 'chef');

export const Picture = ({ art, size }: { art: Art; size: number }) => (
  <Image source={FOOD[art]} style={{ width: size, height: size }} resizeMode="contain" accessible={false} />
);

const ICONS = {
  home: require('../assets/icons/home.png'),
  search: require('../assets/icons/search.png'),
  bag: require('../assets/icons/bag-handle.png'),
  bell: require('../assets/icons/notifications.png'),
  person: require('../assets/icons/person.png'),
  receipt: require('../assets/icons/receipt.png'),
  restaurant: require('../assets/icons/restaurant.png'),
  chart: require('../assets/icons/bar-chart.png'),
  settings: require('../assets/icons/settings.png'),
  heart: require('../assets/icons/heart.png'),
  heartOutline: require('../assets/icons/heart-outline.png'),
  add: require('../assets/icons/add.png'),
  forward: require('../assets/icons/chevron-forward.png'),
  swap: require('../assets/icons/swap-horizontal.png'),
  check: require('../assets/icons/checkmark.png'),
  time: require('../assets/icons/time.png'),
};
export type IconName = keyof typeof ICONS;

export const Icon = ({ name, size = 24, tint = color.icon }: { name: IconName; size?: number; tint?: string }) => (
  <Image source={ICONS[name]} tintColor={tint} style={{ width: size, height: size }} accessible={false} />
);
