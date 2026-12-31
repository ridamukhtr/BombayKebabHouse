import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button, Card, Empty, Line, Row, Screen, Stepper, T } from '../../components/ui';
import { useStore } from '../../store/Store';
import { linesTotal, optionNames, unitPrice } from '../../logic/pricing';
import { money } from '../../logic/format';
import { Picture } from '../../components/images';
import { color } from '../../theme';

export default function BasketScreen() {
  const nav = useNavigation();
  const { state, dispatch } = useStore();
  const items = state.basket.flatMap(line => {
    const product = state.products.find(p => p.id === line.productId);
    return product ? [{ line, product, price: unitPrice(product, line.selections) }] : [];
  });
  const blocked = items.filter(i => i.product.soldOut || i.product.hidden);
  const subtotal = linesTotal(items.map(i => ({ qty: i.line.qty, unitPrice: i.price })));

  if (!items.length) {
    return (
      <Screen>
        <View style={s.art}><Picture art="plate" size={120} /></View>
        <Empty title="Your basket is empty" hint="Add something from the menu to get started." />
        <Button label="Browse the menu" onPress={() => nav.navigate('Customer', { screen: 'Home' })} />
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <>
          {blocked.length ? (
            <T kind="small" tone={color.chilli}>
              Remove {blocked.map(b => b.product.name).join(', ')} to continue. Now sold out.
            </T>
          ) : null}
          <Button label="Go to checkout" disabled={blocked.length > 0} onPress={() => nav.navigate('Checkout')} />
        </>
      }>
      {items.map(({ line, product, price }) => (
        <Card key={line.id}>
          <Row style={s.top}>
            <Picture art={product.art} size={56} />
            <View style={s.flex}>
              <T kind="strong">{product.name}</T>
              {optionNames(product, line.selections).length ? (
                <T kind="small">{optionNames(product, line.selections).join(', ')}</T>
              ) : null}
              {line.note ? <T kind="small">Note: {line.note}</T> : null}
            </View>
            <T kind="strong">{money(price * line.qty)}</T>
          </Row>
          <Row style={s.between}>
            <Stepper label={product.name} value={line.qty} onChange={qty => dispatch({ type: 'basket/qty', id: line.id, qty })} />
            <Row style={s.tight}>
              <Button small kind="outline" label="Edit" onPress={() => nav.navigate('Item', { productId: product.id, lineId: line.id })} />
              <Button small kind="danger" label="Remove" onPress={() => dispatch({ type: 'basket/qty', id: line.id, qty: 0 })} />
            </Row>
          </Row>
        </Card>
      ))}
      <Card>
        <Line label="Subtotal" value={money(subtotal)} strong />
        <T kind="small">Delivery and discounts are worked out at checkout.</T>
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  art: { alignItems: 'center', marginTop: 32, marginBottom: -32 },
  tight: { gap: 6 },
  top: { alignItems: 'flex-start' },
  between: { justifyContent: 'space-between', flexWrap: 'wrap' },
});
