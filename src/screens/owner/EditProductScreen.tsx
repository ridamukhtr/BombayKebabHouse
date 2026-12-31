import React, { useState } from 'react';
import { Pressable, StyleSheet, Switch } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStack } from '../../navigation/types';
import { Button, Card, Chip, Field, Row, Screen, T, Wrap } from '../../components/ui';
import { Picture, PRODUCT_ART } from '../../components/images';
import { useStore } from '../../store/Store';
import { parseMoney } from '../../logic/format';
import { ALLERGENS, DIETARY } from '../../data/menu';
import { OptionGroup, Product } from '../../types';
import { color } from '../../theme';

const toggle = (list: string[], x: string) => (list.includes(x) ? list.filter(y => y !== x) : [...list, x]);

export default function EditProductScreen({ route, navigation }: NativeStackScreenProps<RootStack, 'EditProduct'>) {
  const { state, dispatch } = useStore();
  const existing = state.products.find(p => p.id === route.params.productId);
  const [p, setP] = useState<Product>(() => existing ?? {
    id: `p${Date.now()}`, categoryId: state.categories[0]?.id ?? '', name: '', description: '', price: 0,
    art: 'plate', dietary: [], allergens: [], groups: [], soldOut: false, hidden: false,
  });
  const [price, setPrice] = useState(existing ? (existing.price / 100).toFixed(2) : '');
  const [tried, setTried] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const patch = (x: Partial<Product>) => setP(prev => ({ ...prev, ...x }));
  const pence = parseMoney(price);

  // The option sets already used on the menu can be reused on any product.
  const library = state.products.flatMap(x => x.groups)
    .reduce<OptionGroup[]>((all, g) => (all.some(x => x.id === g.id) ? all : [...all, g]), []);

  const save = () => {
    setTried(true);
    if (!p.name.trim() || pence === null || !p.categoryId) { return; }
    dispatch({ type: 'product/save', product: { ...p, name: p.name.trim(), price: pence } });
    navigation.goBack();
  };

  return (
    <Screen footer={<Button label="Save product" onPress={save} />}>
      <Card>
        <Field label="Name" value={p.name} onChangeText={name => patch({ name })} error={tried && !p.name.trim() ? 'Enter a name.' : null} />
        <Field label="Description" value={p.description} onChangeText={description => patch({ description })} multiline />
        <Field label="Price (£)" keyboardType="decimal-pad" placeholder="7.95" value={price} onChangeText={setPrice} error={tried && pence === null ? 'Enter a price, such as 7.95.' : null} />
      </Card>
      <Card>
        <T kind="heading">Picture</T>
        <Wrap>
          {PRODUCT_ART.map(a => (
            <Pressable key={a} accessibilityRole="button" accessibilityLabel={`Picture: ${a}`} accessibilityState={{ selected: p.art === a }}
              onPress={() => patch({ art: a })} style={[s.art, p.art === a && s.artOn]}>
              <Picture art={a} size={46} />
            </Pressable>
          ))}
        </Wrap>
      </Card>
      <Card>
        <T kind="heading">Category</T>
        <Wrap>{state.categories.map(c => <Chip key={c.id} label={c.name} selected={p.categoryId === c.id} onPress={() => patch({ categoryId: c.id })} />)}</Wrap>
      </Card>
      <Card>
        <T kind="heading">Allergens</T>
        <T kind="small">Customers see these before they add the item.</T>
        <Wrap>{ALLERGENS.map(a => <Chip key={a} label={a} selected={p.allergens.includes(a)} onPress={() => patch({ allergens: toggle(p.allergens, a) })} />)}</Wrap>
      </Card>
      <Card>
        <T kind="heading">Dietary</T>
        <Wrap>{DIETARY.map(d => <Chip key={d} label={d} selected={p.dietary.includes(d)} onPress={() => patch({ dietary: toggle(p.dietary, d) })} />)}</Wrap>
      </Card>
      <Card>
        <T kind="heading">Options and extras</T>
        <Wrap>
          {library.map(g => {
            const on = p.groups.some(x => x.id === g.id);
            return <Chip key={g.id} label={g.name} selected={on} onPress={() => patch({ groups: on ? p.groups.filter(x => x.id !== g.id) : [...p.groups, g] })} />;
          })}
        </Wrap>
      </Card>
      <Card>
        <Row style={s.between}>
          <T kind="strong">Hide from customers</T>
          <Switch accessibilityLabel="Hide from customers" value={p.hidden} onValueChange={hidden => patch({ hidden })} trackColor={{ true: color.leaf, false: '#A9AEBA' }} />
        </Row>
      </Card>
      {existing && !deleting ? <Button kind="danger" label="Delete product" onPress={() => setDeleting(true)} /> : null}
      {existing && deleting ? (
        <Card>
          <T kind="strong">Delete {existing.name}? Past orders keep their record of it.</T>
          <Button kind="danger" label="Delete" onPress={() => { dispatch({ type: 'product/delete', id: existing.id }); navigation.goBack(); }} />
          <Button kind="outline" label="Keep" onPress={() => setDeleting(false)} />
        </Card>
      ) : null}
    </Screen>
  );
}

const s = StyleSheet.create({
  art: { padding: 6, borderRadius: 14, borderWidth: 2, borderColor: color.line },
  artOn: { borderColor: color.brand, backgroundColor: color.brandSoft },
  between: { justifyContent: 'space-between' } });
