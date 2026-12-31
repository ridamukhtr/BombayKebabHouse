import React, { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CustomerTabs } from '../../navigation/types';
import { Chip, ChipScroll, Empty, Screen, T } from '../../components/ui';
import { ProductRow } from '../../components/food';
import { Grid } from '../../components/layout';
import { Icon } from '../../components/images';
import { useStore } from '../../store/Store';
import { color, shadow } from '../../theme';

const FAVOURITES = 'favourites';

export default function SearchScreen({ route, navigation }: BottomTabScreenProps<CustomerTabs, 'Search'>) {
  const { state } = useStore();
  const [query, setQuery] = useState('');
  // The category lives in the route, so Home can open this tab on one.
  const category = route.params?.categoryId;
  const setCategory = (categoryId?: string) => navigation.setParams({ categoryId });
  const { favourites } = state.profile;

  const q = query.trim().toLowerCase();
  const found = state.products.filter(
    p =>
      !p.hidden &&
      (!category || (category === FAVOURITES ? favourites.includes(p.id) : p.categoryId === category)) &&
      (!q || `${p.name} ${p.description} ${p.dietary.join(' ')}`.toLowerCase().includes(q)),
  );

  return (
    <Screen wide>
      <View style={s.search}>
        <Icon name="search" size={22} />
        <TextInput accessibilityLabel="Search the menu" placeholder="Try “lamb” or “vegan”" placeholderTextColor="#6B7387"
          value={query} onChangeText={setQuery} returnKeyType="search" autoCorrect={false} style={s.input} />
      </View>
      <ChipScroll>
        <Chip label="All" selected={!category} onPress={() => setCategory()} />
        {favourites.length ? <Chip label="Favourites" selected={category === FAVOURITES} onPress={() => setCategory(FAVOURITES)} /> : null}
        {state.categories.map(c => <Chip key={c.id} label={c.name} selected={category === c.id} onPress={() => setCategory(c.id)} />)}
      </ChipScroll>
      <T kind="small">{found.length} {found.length === 1 ? 'dish' : 'dishes'}</T>
      {found.length ? <Grid>{found.map(p => <ProductRow key={p.id} product={p} />)}</Grid> : <Empty title="Nothing matches" hint="Try another word or choose All." />}
    </Screen>
  );
}

const s = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, paddingHorizontal: 18, borderRadius: 26, backgroundColor: color.card, boxShadow: shadow.card },
  input: { flex: 1, minHeight: 52, fontSize: 16, color: color.ink },
});
