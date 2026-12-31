import React, { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button, Card, Field, Row, Screen, Stepper, T } from '../../components/ui';
import { useStore } from '../../store/Store';
import { DAYS, minutesToClock, parseMoney, PAYMENT_LABEL } from '../../logic/format';
import { DayHours, PaymentMethod, Settings, Zone } from '../../types';
import { color } from '../../theme';

const Toggle = ({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) => (
  <Row style={s.between}>
    <T style={s.flex}>{label}</T>
    <Switch accessibilityLabel={label} value={value} onValueChange={onChange} trackColor={{ true: color.leaf, false: '#A9AEBA' }} />
  </Row>
);

/** Keeps what is typed, and saves only when it is a valid price. */
const MoneyField = ({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) => {
  const [text, setText] = useState((value / 100).toFixed(2));
  const bad = parseMoney(text) === null;
  return (
    <Field label={label} keyboardType="decimal-pad" value={text} error={bad ? 'Not saved. Enter a price.' : null}
      onChangeText={t => {
        setText(t);
        const n = parseMoney(t);
        if (n !== null) { onChange(n); }
      }} />
  );
};

export default function SettingsScreen() {
  const nav = useNavigation();
  const { state, dispatch } = useStore();
  const { settings } = state;
  const [prefix, setPrefix] = useState('');
  const set = (patch: Partial<Settings>) => dispatch({ type: 'settings', patch });
  const setDay = (i: number, p: Partial<DayHours>) => set({ hours: settings.hours.map((h, j) => (i === j ? { ...h, ...p } : h)) });
  const setZone = (z: Zone, p: Partial<Zone>) => set({ zones: settings.zones.map(x => (x.prefix === z.prefix ? { ...x, ...p } : x)) });
  const newPrefix = prefix.trim().toUpperCase();
  const canAdd = /^[A-Z]{1,2}\d[A-Z\d]?$/.test(newPrefix) && !settings.zones.some(z => z.prefix === newPrefix);

  return (
    <Screen>
      <Button kind="dark" label="Promotions and vouchers" onPress={() => nav.navigate('Promotions')} />
      <Card>
        <T kind="heading">Ordering</T>
        <Toggle label="Take online orders" value={!settings.paused} onChange={v => set({ paused: !v })} />
        <Toggle label="Allow scheduled orders" value={settings.scheduling} onChange={scheduling => set({ scheduling })} />
        <Row style={s.between}>
          <T style={s.flex}>Scheduled orders per {settings.slotMinutes}-minute slot</T>
          <Stepper label="slot capacity" value={settings.slotCapacity} onChange={slotCapacity => set({ slotCapacity })} />
        </Row>
      </Card>
      <Card>
        <T kind="heading">Payment methods</T>
        {(Object.keys(PAYMENT_LABEL) as PaymentMethod[]).map(m => (
          <Toggle key={m} label={PAYMENT_LABEL[m]} value={settings.payments[m]} onChange={v => set({ payments: { ...settings.payments, [m]: v } })} />
        ))}
      </Card>
      <Card>
        <T kind="heading">Opening hours</T>
        {[1, 2, 3, 4, 5, 6, 0].map(i => {
          const h = settings.hours[i];
          return (
            <View key={i} style={s.day}>
              <Toggle label={h.closed ? `${DAYS[i]}: closed` : `${DAYS[i]}: ${minutesToClock(h.open)} to ${minutesToClock(h.close)}`} value={!h.closed} onChange={v => setDay(i, { closed: !v })} />
              {!h.closed ? (
                <Row>
                  <Button small kind="outline" style={s.flex} label="Open −30" disabled={h.open <= 0} onPress={() => setDay(i, { open: h.open - 30 })} />
                  <Button small kind="outline" style={s.flex} label="Open +30" disabled={h.open + 30 >= h.close} onPress={() => setDay(i, { open: h.open + 30 })} />
                  <Button small kind="outline" style={s.flex} label="Close −30" disabled={h.close - 30 <= h.open} onPress={() => setDay(i, { close: h.close - 30 })} />
                  <Button small kind="outline" style={s.flex} label="Close +30" disabled={h.close >= 1440} onPress={() => setDay(i, { close: h.close + 30 })} />
                </Row>
              ) : null}
            </View>
          );
        })}
      </Card>
      <Card>
        <T kind="heading">Delivery areas</T>
        <MoneyField label="Free delivery over (£)" value={settings.freeDeliveryOver} onChange={freeDeliveryOver => set({ freeDeliveryOver })} />
        {settings.zones.map(z => (
          <View key={z.prefix} style={s.day}>
            <Row style={s.between}>
              <T kind="strong">{z.prefix}</T>
              <Button small kind="danger" label="Remove" onPress={() => set({ zones: settings.zones.filter(x => x !== z) })} />
            </Row>
            <Row style={s.top}>
              <View style={s.flex}><MoneyField label="Fee (£)" value={z.fee} onChange={fee => setZone(z, { fee })} /></View>
              <View style={s.flex}><MoneyField label="Minimum order (£)" value={z.minOrder} onChange={minOrder => setZone(z, { minOrder })} /></View>
            </Row>
          </View>
        ))}
        <Field label="Add a postcode area, such as E14" autoCapitalize="characters" value={prefix} onChangeText={setPrefix} />
        <Button small label="Add area" disabled={!canAdd} onPress={() => {
          set({ zones: [...settings.zones, { prefix: newPrefix, fee: 299, minOrder: 1500 }] });
          setPrefix('');
        }} />
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  between: { justifyContent: 'space-between' },
  top: { alignItems: 'flex-start' },
  day: { gap: 6, borderTopWidth: 1, borderColor: color.line, paddingTop: 10 },
});
