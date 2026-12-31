import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStack } from '../../navigation/types';
import { Badge, Button, Card, Empty, Field, IconButton, Row, Screen, Stepper, T } from '../../components/ui';
import { useLayout } from '../../components/layout';
import { Icon, Picture } from '../../components/images';
import { useStore } from '../../store/Store';
import { invalidGroups, unitPrice } from '../../logic/pricing';
import { money } from '../../logic/format';
import { OptionGroup, Selections } from '../../types';
import { color, radius } from '../../theme';

const NOTE_LIMIT = 140;

const rule = (g: OptionGroup) => {
  if (g.min === 1 && g.max === 1) { return 'Required, choose 1'; }
  if (g.min > 0) { return `Required, choose ${g.min} to ${g.max}`; }
  return `Optional, up to ${g.max}`;
};

export default function ItemScreen({ route, navigation }: NativeStackScreenProps<RootStack, 'Item'>) {
  const { state, dispatch } = useStore();
  const product = state.products.find(p => p.id === route.params.productId);
  const editing = state.basket.find(l => l.id === route.params.lineId);
  const { short } = useLayout();
  const [selections, setSelections] = useState<Selections>(editing?.selections ?? {});
  const [qty, setQty] = useState(editing?.qty ?? 1);
  const [note, setNote] = useState(editing?.note ?? '');

  if (!product || product.hidden) {
    return <Empty title="No longer available" hint="Go back to choose something else." />;
  }

  const missing = invalidGroups(product, selections);
  const favourite = state.profile.favourites.includes(product.id);

  const toggle = (g: OptionGroup, id: string) =>
    setSelections(prev => {
      const chosen = prev[g.id] ?? [];
      if (chosen.includes(id)) {
        return { ...prev, [g.id]: chosen.filter(x => x !== id) };
      }
      if (g.max === 1) {
        return { ...prev, [g.id]: [id] };
      }
      return chosen.length < g.max ? { ...prev, [g.id]: [...chosen, id] } : prev;
    });

  const save = () => {
    dispatch({
      type: 'basket/save',
      line: { id: editing?.id ?? `l${Date.now()}`, productId: product.id, qty, selections, note: note.trim() },
    });
    navigation.goBack();
  };

  return (
    <Screen
      footer={
        <>
          {missing.length ? <T kind="small">Still to choose: {missing.join(', ')}</T> : null}
          <Row>
            <Stepper label="quantity" value={qty} onChange={setQty} />
            <Button
              style={s.flex}
              disabled={missing.length > 0 || product.soldOut}
              label={
                product.soldOut
                  ? 'Sold out'
                  : `${editing ? 'Update' : 'Add'}  ${money(qty * unitPrice(product, selections))}`
              }
              onPress={save}
            />
          </Row>
        </>
      }>
      <View style={[s.hero, short && s.heroShort]}>
        <Picture art={product.art} size={short ? 120 : 190} />
        <IconButton
          name={favourite ? 'heart' : 'heartOutline'}
          label={favourite ? 'Remove from favourites' : 'Save to favourites'}
          tint={color.brand}
          bg={color.card}
          style={s.heart}
          onPress={() => dispatch({ type: 'favourite', productId: product.id })}
        />
      </View>
      <T kind="title">{product.name}</T>
      <T tone={color.inkSoft}>{product.description}</T>
      <Row style={s.wrap}>
        <T kind="heading">{money(product.price)}</T>
        {product.dietary.map(d => <Badge key={d} label={d} tone="leaf" />)}
      </Row>
      <Card style={s.allergens}>
        <T kind="strong">
          {product.allergens.length ? `Contains: ${product.allergens.join(', ')}` : 'No listed allergens'}
        </T>
        <T kind="small" tone={color.ink}>
          Extras may add other allergens. If you have an allergy, call us before you order.
        </T>
      </Card>
      {product.groups.map(g => (
        <Card key={g.id}>
          <View>
            <T kind="heading">{g.name}</T>
            <T kind="small">{rule(g)}</T>
          </View>
          {g.options.map(o => {
            const chosen = selections[g.id] ?? [];
            const on = chosen.includes(o.id);
            const full = !on && g.max > 1 && chosen.length >= g.max;
            return (
              <Pressable
                key={o.id}
                accessibilityRole={g.max === 1 ? 'radio' : 'checkbox'}
                accessibilityState={{ checked: on, disabled: full }}
                accessibilityLabel={o.name}
                disabled={full}
                onPress={() => toggle(g, o.id)}
                style={[s.option, full && s.full]}>
                <View style={[s.mark, g.max === 1 && s.round, on && s.markOn]}>
                  {on ? <Icon name="check" size={18} tint={color.white} /> : null}
                </View>
                <T style={s.flex}>{o.name}</T>
                {o.price ? <T tone={color.inkSoft}>+{money(o.price)}</T> : null}
              </Pressable>
            );
          })}
        </Card>
      ))}
      <Card>
        <Field
          label={`Special instructions (${note.length}/${NOTE_LIMIT})`}
          placeholder="For example, sauce on the side"
          value={note}
          onChangeText={setNote}
          maxLength={NOTE_LIMIT}
          multiline
        />
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { flexWrap: 'wrap' },
  hero: { height: 230, borderRadius: radius.l, backgroundColor: color.brandSoft, alignItems: 'center', justifyContent: 'center' },
  heroShort: { height: 140 },
  heart: { position: 'absolute', top: 14, right: 14, width: 44, height: 44, borderRadius: 22 },
  allergens: { backgroundColor: color.chilliSoft, gap: 2 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46 },
  full: { opacity: 0.4 },
  mark: { width: 26, height: 26, borderRadius: 6, borderWidth: 2, borderColor: '#B9BECC', alignItems: 'center', justifyContent: 'center' },
  round: { borderRadius: 13 },
  markOn: { backgroundColor: color.brand, borderColor: color.brand },
});
