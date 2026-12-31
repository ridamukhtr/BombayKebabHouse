import React, { useRef, useState } from 'react';
import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button, Card, Chip, ChipScroll, Empty, Field, Row, Screen, T, Wrap } from '../../components/ui';
import { TotalsBlock } from '../../components/orderParts';
import { useLayout } from '../../components/layout';
import { useNow, useStore } from '../../store/Store';
import { computeTotals, findZone, linesTotal, toOrderLine, voucherProblem } from '../../logic/pricing';
import { availableSlots, isOpen } from '../../logic/schedule';
import { addDays, clock, money, PAYMENT_LABEL, shortDate } from '../../logic/format';
import { Order, PaymentMethod } from '../../types';
import { BRANCH_ID } from '../../data/seed';
import { color, radius } from '../../theme';

export default function CheckoutScreen() {
  const nav = useNavigation();
  const { insets } = useLayout();
  const { state, dispatch } = useStore();
  const { settings, profile, orderType } = state;
  const now = useNow();
  const open = isOpen(settings, now);

  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const first = profile.addresses[0];
  const [line1, setLine1] = useState(first?.line1 ?? '');
  const [postcode, setPostcode] = useState(first?.postcode ?? '');
  const [instructions, setInstructions] = useState(first?.instructions ?? '');
  const [later, setLater] = useState(false);
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState<number | null>(null);
  const [codeText, setCodeText] = useState('');
  const [code, setCode] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [tried, setTried] = useState(false);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState(false);
  // One id per checkout: the store ignores a second order with the same id.
  const orderId = useRef(`mine-${Date.now()}`);
  const placed = useRef(false);

  const lines = state.basket.flatMap(l => {
    const p = state.products.find(x => x.id === l.productId);
    return p && !p.soldOut && !p.hidden ? [toOrderLine(l, p)] : [];
  });
  if (!lines.length || lines.length !== state.basket.length) {
    return <Empty title="Check your basket" hint="It is empty or something in it has sold out." />;
  }

  const subtotal = linesTotal(lines);
  const zone = findZone(postcode, settings.zones);
  const found = state.vouchers.find(v => v.code === code);
  const voucherIssue = code ? voucherProblem(found, subtotal, now) : null;
  const voucher = found && !voucherIssue ? found : null;
  const totals = computeTotals(subtotal, orderType, zone, settings, voucher);

  const scheduled = later || !open;
  const slots = availableSlots(settings, state.orders, now, day);
  const chosenSlot = slot && slots.includes(slot) ? slot : null;
  const delivery = orderType === 'delivery';

  const errors = {
    name: name.trim() ? null : 'Enter your name.',
    phone: /^[+\d][\d\s]{9,}$/.test(phone.trim()) ? null : 'Enter a phone number, such as 07700 900123.',
    line1: !delivery || line1.trim() ? null : 'Enter your address.',
    postcode: !delivery || zone ? null : `We deliver to ${settings.zones.map(z => z.prefix).join(', ')}. Enter a full postcode there, or choose collection.`,
    minimum: delivery && zone && subtotal < zone.minOrder ? `The minimum for ${zone.prefix} is ${money(zone.minOrder)}. Add ${money(zone.minOrder - subtotal)} more.` : null,
    time: scheduled && !chosenSlot ? 'Choose a time.' : null,
    method: method && settings.payments[method] ? null : 'Choose how to pay.',
  };
  const show = (e: string | null) => (tried ? e : null);
  const ready = Object.values(errors).every(e => !e);

  const place = (paid: boolean) => {
    if (placed.current || !method) {
      return;
    }
    placed.current = true;
    const at = Date.now();
    const order: Order = {
      ...totals,
      id: orderId.current,
      number: 0, // the store gives the real number
      branchId: BRANCH_ID,
      createdAt: at,
      scheduledFor: scheduled ? chosenSlot : null,
      type: orderType,
      mine: true,
      customerName: name.trim(),
      phone: phone.trim(),
      address: delivery ? { line1: line1.trim(), postcode: postcode.trim().toUpperCase(), instructions: instructions.trim() } : null,
      lines,
      voucher: voucher?.code ?? null,
      payment: { method, status: paid ? 'paid' : 'unpaid', ref: paid ? `demo_${at}` : 'cash' },
      status: 'received',
      history: [{ status: 'received', at }],
      reason: null,
      prepMinutes: settings.prepMinutes,
      driverId: null,
    };
    setPaying(false);
    dispatch({ type: 'order/place', order });
    nav.reset({
      index: 2,
      routes: [{ name: 'Roles' }, { name: 'Customer' }, { name: 'Track', params: { orderId: order.id } }],
    });
  };

  const submit = () => {
    setTried(true);
    if (!ready || settings.paused) {
      return;
    }
    if (method === 'cash') {
      place(false);
    } else {
      setPayError(false);
      setPaying(true);
    }
  };

  const applyCode = () => {
    const value = codeText.trim().toUpperCase();
    const problem = voucherProblem(state.vouchers.find(v => v.code === value), subtotal, now);
    setCodeError(problem);
    setCode(problem ? null : value);
  };

  return (
    <Screen
      footer={
        <>
          {settings.paused ? <T tone={color.chilli}>We’ve paused orders for now. Please try again soon.</T> : null}
          {tried && !ready ? <T tone={color.chilli}>{Object.values(errors).find(Boolean)}</T> : null}
          <Button
            disabled={settings.paused}
            label={`${method === 'cash' ? 'Place order' : 'Pay'}  ${money(totals.total)}`}
            onPress={submit}
          />
        </>
      }>
      <Card>
        <T kind="heading">How would you like it?</T>
        <Wrap>
          <Chip label="Delivery" selected={delivery} onPress={() => dispatch({ type: 'orderType', value: 'delivery' })} />
          <Chip label="Collection" selected={!delivery} onPress={() => dispatch({ type: 'orderType', value: 'collection' })} />
        </Wrap>
      </Card>
      <Card>
        <T kind="heading">Your details</T>
        <Field label="Name" value={name} onChangeText={setName} autoComplete="name" error={show(errors.name)} />
        <Field label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" autoComplete="tel" error={show(errors.phone)} />
      </Card>
      {delivery ? (
        <Card>
          <T kind="heading">Deliver to</T>
          {profile.addresses.length ? (
            <Wrap>
              {profile.addresses.map(a => (
                <Chip
                  key={a.id}
                  label={a.label}
                  selected={a.line1 === line1 && a.postcode === postcode}
                  onPress={() => {
                    setLine1(a.line1);
                    setPostcode(a.postcode);
                    setInstructions(a.instructions);
                  }}
                />
              ))}
            </Wrap>
          ) : null}
          <Field label="Address" value={line1} onChangeText={setLine1} error={show(errors.line1)} />
          <Field label="Postcode" placeholder="E1 6AN" autoCapitalize="characters" value={postcode} onChangeText={setPostcode} error={show(errors.postcode)} />
          {zone ? (
            <T kind="small" tone={color.leaf}>
              We deliver here. Fee {money(zone.fee)}, free over {money(settings.freeDeliveryOver)}.
            </T>
          ) : null}
          {errors.minimum ? <T kind="small" tone={color.chilli}>{errors.minimum}</T> : null}
          <Field label="Flat, door or buzzer (optional)" value={instructions} onChangeText={setInstructions} maxLength={120} />
        </Card>
      ) : null}
      <Card>
        <T kind="heading">When?</T>
        <Wrap>
          <Chip label={`As soon as possible (${settings.prepMinutes} min prep)`} disabled={!open} selected={!scheduled} onPress={() => setLater(false)} />
          {settings.scheduling ? <Chip label="Schedule" selected={scheduled} onPress={() => setLater(true)} /> : null}
        </Wrap>
        {!open && !settings.scheduling ? <T tone={color.chilli}>We’re closed and not taking orders for later.</T> : null}
        {scheduled && settings.scheduling ? (
          <>
            <ChipScroll>
              {[0, 1, 2, 3, 4, 5, 6].map(d => (
                <Chip key={d} label={d === 0 ? 'Today' : shortDate(addDays(now, d))} selected={day === d} onPress={() => { setDay(d); setSlot(null); }} />
              ))}
            </ChipScroll>
            {slots.length ? (
              <ChipScroll>
                {slots.map(at => <Chip key={at} label={clock(at)} selected={chosenSlot === at} onPress={() => setSlot(at)} />)}
              </ChipScroll>
            ) : (
              <T kind="small">No times left on this day. Try another.</T>
            )}
            {show(errors.time) ? <T kind="small" tone={color.chilli}>{errors.time}</T> : null}
          </>
        ) : null}
      </Card>
      <Card>
        <T kind="heading">Voucher</T>
        {voucher ? (
          <Row style={s.between}>
            <T tone={color.leaf} style={s.flex}>{voucher.code} applied</T>
            <Button small kind="outline" label="Remove" onPress={() => { setCode(null); setCodeText(''); }} />
          </Row>
        ) : (
          <>
            <Field label="Code (try WELCOME10)" autoCapitalize="characters" autoCorrect={false} value={codeText} onChangeText={setCodeText} error={codeError ?? voucherIssue} />
            <Button small kind="outline" label="Apply code" disabled={!codeText.trim()} onPress={applyCode} />
          </>
        )}
      </Card>
      <Card>
        <T kind="heading">Pay with</T>
        <Wrap>
          {(Object.keys(PAYMENT_LABEL) as PaymentMethod[])
            .filter(m => settings.payments[m])
            .map(m => (
              <Chip key={m} label={m === 'cash' ? `Cash on ${orderType}` : PAYMENT_LABEL[m]} selected={method === m} onPress={() => setMethod(m)} />
            ))}
        </Wrap>
        {show(errors.method) ? <T kind="small" tone={color.chilli}>{errors.method}</T> : null}
      </Card>
      <Card>
        <T kind="heading">Order summary</T>
        {lines.map((l, i) => (
          <Row key={i} style={s.top}>
            <T style={s.flex}>{l.qty}× {l.name}</T>
            <T>{money(l.qty * l.unitPrice)}</T>
          </Row>
        ))}
        <TotalsBlock totals={totals} voucher={voucher?.code} type={orderType} />
      </Card>

      <Modal visible={paying} transparent animationType="slide" onRequestClose={() => setPaying(false)}>
        <View style={s.scrim}>
          <ScrollView style={s.sheetBox} contentContainerStyle={[s.sheet, { paddingBottom: 24 + insets.bottom }]}>
            <T kind="heading">Demo payment</T>
            <T>
              {method ? PAYMENT_LABEL[method] : ''} for {money(totals.total)}. No card details are asked for and no money moves.
            </T>
            {payError ? (
              <T tone={color.chilli}>Payment didn’t go through. You haven’t been charged and your basket is safe. Try again or pay another way.</T>
            ) : null}
            <Button label={payError ? 'Try again: approve' : 'Approve payment'} onPress={() => place(true)} />
            <Button kind="outline" label="Simulate a failed payment" onPress={() => setPayError(true)} />
            <Button kind="outline" label="Back to checkout" onPress={() => setPaying(false)} />
          </ScrollView>
        </View>
      </Modal>
    </Screen>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  between: { justifyContent: 'space-between' },
  top: { alignItems: 'flex-start' },
  scrim: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(23,24,28,0.6)' },
  sheetBox: { flexGrow: 0, width: '100%', maxWidth: 560, alignSelf: 'center', backgroundColor: color.card, borderTopLeftRadius: radius.l, borderTopRightRadius: radius.l },
  sheet: { padding: 20, gap: 12 },
});
