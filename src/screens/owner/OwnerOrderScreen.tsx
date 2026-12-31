import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStack } from '../../navigation/types';
import { Button, Card, Chip, Empty, Row, Screen, Stepper, T, Wrap } from '../../components/ui';
import { OrderLines, paymentLine, StatusBadge, TotalsBlock, whenLine } from '../../components/orderParts';
import { useStore } from '../../store/Store';
import { isCompleted, isFinished, nextStatus } from '../../logic/orders';
import { clock, STATUS_LABEL } from '../../logic/format';
import { seedDrivers } from '../../data/seed';
import { color } from '../../theme';

const REASONS = ['Too busy', 'Item unavailable', 'Outside delivery area', 'Customer asked to cancel'];

export default function OwnerOrderScreen({ route }: NativeStackScreenProps<RootStack, 'OwnerOrder'>) {
  const { state, dispatch } = useStore();
  const [stopping, setStopping] = useState(false);
  const [refunding, setRefunding] = useState(false);
  const order = state.orders.find(o => o.id === route.params.orderId);
  if (!order) {
    return <Empty title="Order not found" hint="Go back and choose another." />;
  }
  const id = order.id;
  const next = nextStatus(order);
  const live = !isFinished(order);
  const verb = order.status === 'received' ? 'Reject' : 'Cancel';
  const paid = order.payment.status === 'paid';

  return (
    <Screen
      footer={next ? (
        <Button label={next === 'accepted' ? 'Accept order' : `Mark as ${STATUS_LABEL[next].toLowerCase()}`} onPress={() => dispatch({ type: 'order/advance', id })} />
      ) : null}>
      <Row style={s.between}>
        <T kind="title">#{order.number}</T>
        <StatusBadge status={order.status} />
      </Row>
      {order.reason ? <T tone={color.chilli}>Reason: {order.reason}</T> : null}
      <Card>
        <T kind="heading">{order.type === 'delivery' ? 'Delivery' : 'Collection'}</T>
        <T>{whenLine(order)}</T>
        <T>{order.customerName}, {order.phone}</T>
        {order.address ? <T>{order.address.line1}, {order.address.postcode}</T> : null}
        {order.address?.instructions ? <T kind="small">{order.address.instructions}</T> : null}
      </Card>
      {live && order.type === 'delivery' ? (
        <Card>
          <T kind="heading">Driver</T>
          {order.status === 'ready' && !order.driverId ? <T kind="small">Assign a driver to move this order on.</T> : null}
          <Wrap>
            {seedDrivers.map(d => (
              <Chip key={d.id} label={d.name} disabled={order.status === 'on_the_way'} selected={order.driverId === d.id}
                onPress={() => dispatch({ type: 'order/driver', id, driverId: order.driverId === d.id ? null : d.id })} />
            ))}
          </Wrap>
          {order.driverId && order.status !== 'on_the_way' ? <T kind="small">Tap the name again to remove.</T> : null}
        </Card>
      ) : null}
      {['received', 'accepted', 'preparing'].includes(order.status) ? (
        <Card>
          <Row style={s.between}>
            <T kind="strong" style={s.flex}>Preparation time (minutes)</T>
            <Stepper label="preparation time" min={5} by={5} value={order.prepMinutes}
              onChange={minutes => dispatch({ type: 'order/prep', id, minutes })} />
          </Row>
        </Card>
      ) : null}
      <Card>
        <OrderLines order={order} />
        <TotalsBlock totals={order} voucher={order.voucher} type={order.type} />
      </Card>
      <Card>
        <T kind="heading">Payment</T>
        <T>{paymentLine(order)}</T>
        <T kind="small">Reference {order.payment.ref}</T>
        {isCompleted(order) && paid && !refunding ? <Button small kind="danger" label="Refund in full" onPress={() => setRefunding(true)} /> : null}
        {refunding && paid ? (
          <>
            <T kind="strong">Refund this order in full?</T>
            <Row>
              <Button small style={s.flex} kind="danger" label="Refund" onPress={() => dispatch({ type: 'order/refund', id })} />
              <Button small style={s.flex} kind="outline" label="Keep payment" onPress={() => setRefunding(false)} />
            </Row>
          </>
        ) : null}
      </Card>
      <Card>
        <T kind="heading">History</T>
        {order.history.map((h, i) => <T key={i} kind="small">{clock(h.at)}  {STATUS_LABEL[h.status]}</T>)}
      </Card>
      {live && !stopping ? <Button kind="danger" label={`${verb} order`} onPress={() => setStopping(true)} /> : null}
      {live && stopping ? (
        <Card>
          <T kind="heading">Why {verb.toLowerCase()} this order?</T>
          {paid ? <T kind="small">The customer will be refunded.</T> : null}
          <Wrap>{REASONS.map(reason => <Chip key={reason} label={reason} onPress={() => { dispatch({ type: 'order/stop', id, reason }); setStopping(false); }} />)}</Wrap>
          <Button small kind="outline" label="Keep order" onPress={() => setStopping(false)} />
        </Card>
      ) : null}
    </Screen>
  );
}

const s = StyleSheet.create({ flex: { flex: 1 }, between: { justifyContent: 'space-between' } });
