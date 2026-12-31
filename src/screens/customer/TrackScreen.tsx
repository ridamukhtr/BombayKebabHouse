import React from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStack } from '../../navigation/types';
import { Button, Card, Empty, Row, Screen, T } from '../../components/ui';
import { OrderLines, paymentLine, TotalsBlock, whenLine } from '../../components/orderParts';
import { Picture } from '../../components/images';
import { useStore } from '../../store/Store';
import { flowFor, isFinished, isVoid } from '../../logic/orders';
import { clock, STATUS_LABEL } from '../../logic/format';
import { seedDrivers, SUPPORT_PHONE } from '../../data/seed';
import { color, radius } from '../../theme';

export default function TrackScreen({ route, navigation }: NativeStackScreenProps<RootStack, 'Track'>) {
  const { state } = useStore();
  const order = state.orders.find(o => o.id === route.params.orderId);
  if (!order) {
    return <Empty title="Order not found" hint="Go back and try again." />;
  }
  const steps = isVoid(order) ? order.history.map(h => h.status) : flowFor(order);
  const reached = steps.indexOf(order.status);
  const driver = seedDrivers.find(d => d.id === order.driverId);

  const heroArt = order.status === 'on_the_way' || order.status === 'driver_assigned'
    ? 'scooter'
    : isVoid(order) ? 'plate' : isFinished(order) ? 'doner' : 'chef';

  return (
    <Screen>
      <View style={s.hero}>
      <Picture art={heroArt} size={120} />
      <T kind="title">{STATUS_LABEL[order.status]}</T>
      <T tone={color.inkSoft} style={s.center}>
        {isVoid(order)
          ? order.reason
          : order.scheduledFor
            ? whenLine(order)
            : isFinished(order)
              ? 'Enjoy your meal.'
              : `Around ${order.prepMinutes} minutes to prepare`}
      </T>
      </View>
      <Card>
        {steps.map((st, i) => {
          const done = i <= reached;
          const at = [...order.history].reverse().find(h => h.status === st)?.at;
          return (
            <Row key={st} style={s.step}>
              <View style={[s.dot, done && s.dotOn]} />
              <T kind={i === reached ? 'strong' : 'body'} tone={done ? color.ink : color.inkSoft} style={s.flex}>
                {STATUS_LABEL[st]}{st === 'driver_assigned' && driver ? `: ${driver.name}` : ''}
              </T>
              {done && at ? <T kind="small">{clock(at)}</T> : null}
            </Row>
          );
        })}
      </Card>
      <Card>
        <T kind="heading">{order.type === 'delivery' ? 'Delivery' : 'Collection'}</T>
        <T>{whenLine(order)}</T>
        {order.address ? <T>{order.address.line1}, {order.address.postcode}</T> : null}
        <T kind="small">Payment: {paymentLine(order)}</T>
        {order.payment.method !== 'cash' ? <T kind="small">Reference {order.payment.ref}</T> : null}
      </Card>
      <Card>
        <OrderLines order={order} />
        <TotalsBlock totals={order} voucher={order.voucher} type={order.type} />
      </Card>
      {!isFinished(order) ? (
        <Button label="See it in the kitchen (demo)" onPress={() => navigation.navigate('Kitchen')} />
      ) : null}
      <Button kind="outline" label="Call the shop" onPress={() => Linking.openURL(`tel:${SUPPORT_PHONE.replace(/\s/g, '')}`).catch(() => {})} />
    </Screen>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  hero: { alignItems: 'center', gap: 4, padding: 20, borderRadius: radius.l, backgroundColor: color.brandSoft },
  step: { minHeight: 34, gap: 12 },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: '#B9BECC' },
  dotOn: { backgroundColor: color.brand, borderColor: color.brand },
});
