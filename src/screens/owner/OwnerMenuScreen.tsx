import React, { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Badge, Button, Card, Chip, ChipScroll, Field, Row, Screen, T } from '../../components/ui';
import { Grid } from '../../components/layout';
import { Picture } from '../../components/images';
import { useStore } from '../../store/Store';
import { money } from '../../logic/format';
import { color } from '../../theme';

const Categories = () => {
  const { state, dispatch } = useStore();
  const [name, setName] = useState('');
  return (
    <Card>
      <T kind="small">Only empty categories can be removed.</T>
      {state.categories.map(c => {
        const used = state.products.filter(p => p.categoryId === c.id).length;
        return (
          <Row key={c.id} style={s.bottom}>
            <View style={s.flex}>
              <Field label={`${used} ${used === 1 ? 'product' : 'products'}`} value={c.name} onChangeText={n => dispatch({ type: 'category/save', category: { ...c, name: n } })} />
            </View>
            <Button small kind="danger" label="Remove" disabled={used > 0} onPress={() => dispatch({ type: 'category/delete', id: c.id })} />
          </Row>
        );
      })}
      <Field label="New category" value={name} onChangeText={setName} />
      <Button small label="Add category" disabled={!name.trim()} onPress={() => {
        dispatch({ type: 'category/save', category: { id: `c${Date.now()}`, name: name.trim() } });
        setName('');
      }} />
    </Card>
  );
};

export default function OwnerMenuScreen() {
  const nav = useNavigation();
  const { state, dispatch } = useStore();
  const [category, setCategory] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const list = state.products.filter(p => !category || p.categoryId === category);
  return (
    <Screen wide>
      <Row>
        <Button small style={s.flex} label="Add product" onPress={() => nav.navigate('EditProduct', {})} />
        <Button small style={s.flex} kind="outline" label={editing ? 'Done' : 'Edit categories'} onPress={() => setEditing(!editing)} />
      </Row>
      {editing ? <Categories /> : (
        <>
          <ChipScroll>
            <Chip label="All" selected={!category} onPress={() => setCategory(null)} />
            {state.categories.map(c => <Chip key={c.id} label={c.name} selected={category === c.id} onPress={() => setCategory(c.id)} />)}
          </ChipScroll>
          {!list.length ? <T>No products in this category yet.</T> : null}
          <Grid>
          {list.map(p => (
            <Card key={p.id}>
              <Row>
                <Picture art={p.art} size={52} />
                <View style={s.flex}>
                  <T kind="strong">{p.name}</T>
                  <T>{money(p.price)}</T>
                </View>
                {p.hidden ? <Badge label="Hidden" /> : null}
                <Button small kind="outline" label="Edit" onPress={() => nav.navigate('EditProduct', { productId: p.id })} />
              </Row>
              <Row style={s.between}>
                <T tone={p.soldOut ? color.chilli : color.leaf}>{p.soldOut ? 'Sold out' : 'Available'}</T>
                <Switch accessibilityLabel={`${p.name} available`} value={!p.soldOut} trackColor={{ true: color.leaf, false: '#A9AEBA' }}
                  onValueChange={v => dispatch({ type: 'product/save', product: { ...p, soldOut: !v } })} />
              </Row>
            </Card>
          ))}
          </Grid>
        </>
      )}
    </Screen>
  );
}

const s = StyleSheet.create({ flex: { flex: 1 }, bottom: { alignItems: 'flex-end' }, between: { justifyContent: 'space-between' } });
