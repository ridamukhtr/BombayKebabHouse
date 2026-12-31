import React, { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import { Button, Card, Chip, Field, Row, Screen, T, Wrap } from '../../components/ui';
import { useNow, useStore } from '../../store/Store';
import { addDays, money, parseMoney, shortDate } from '../../logic/format';
import { Voucher } from '../../types';
import { color } from '../../theme';

const KINDS = { percent: 'Percent off', fixed: 'Amount off', freeDelivery: 'Free delivery' };
const offer = (v: Voucher) =>
  v.kind === 'percent' ? `${v.value}% off` : v.kind === 'fixed' ? `${money(v.value)} off` : 'Free delivery';

export default function PromotionsScreen() {
  const { state, dispatch } = useStore();
  const now = useNow();
  const [code, setCode] = useState('');
  const [kind, setKind] = useState<Voucher['kind']>('percent');
  const [value, setValue] = useState('');
  const [min, setMin] = useState('15.00');
  const [days, setDays] = useState(30);

  const name = code.trim().toUpperCase();
  const minSpend = parseMoney(min);
  const amount = kind === 'freeDelivery' ? 0 : kind === 'fixed' ? parseMoney(value) : /^\d{1,3}$/.test(value) ? Number(value) : null;
  const taken = state.vouchers.some(v => v.code === name);
  const valid = /^[A-Z0-9]{3,16}$/.test(name) && !taken && minSpend !== null && amount !== null &&
    (kind === 'freeDelivery' || amount > 0) && (kind !== 'percent' || amount <= 100);

  return (
    <Screen>
      {state.vouchers.map(v => {
        const ended = now > v.endsAt;
        return (
          <Card key={v.code}>
            <Row>
              <View style={s.flex}>
                <T kind="heading">{v.code}</T>
                <T>{offer(v)}, minimum {money(v.minSpend)}</T>
              </View>
              <Switch accessibilityLabel={`${v.code} active`} disabled={ended} value={v.active && !ended} trackColor={{ true: color.leaf, false: '#A9AEBA' }}
                onValueChange={active => dispatch({ type: 'voucher/save', voucher: { ...v, active } })} />
            </Row>
            <T kind="small">{v.used} of {v.usageLimit} used. {ended ? 'Ended' : 'Ends'} {shortDate(v.endsAt)}</T>
          </Card>
        );
      })}
      <Card>
        <T kind="heading">New voucher</T>
        <Field label="Code" autoCapitalize="characters" autoCorrect={false} maxLength={16} value={code} onChangeText={setCode} error={taken ? 'That code already exists.' : null} />
        <Wrap>{(Object.keys(KINDS) as Voucher['kind'][]).map(k => <Chip key={k} label={KINDS[k]} selected={kind === k} onPress={() => { setKind(k); setValue(''); }} />)}</Wrap>
        {kind !== 'freeDelivery' ? <Field label={kind === 'percent' ? 'Percent (1 to 100)' : 'Amount (£)'} keyboardType="decimal-pad" value={value} onChangeText={setValue} /> : null}
        <Field label="Minimum spend (£)" keyboardType="decimal-pad" value={min} onChangeText={setMin} />
        <Wrap>{[7, 30, 90].map(d => <Chip key={d} label={`Runs ${d} days`} selected={days === d} onPress={() => setDays(d)} />)}</Wrap>
        <Button label="Create voucher" disabled={!valid} onPress={() => {
          dispatch({ type: 'voucher/save', voucher: { code: name, kind, value: amount ?? 0, minSpend: minSpend ?? 0, usageLimit: 100, used: 0, endsAt: addDays(now, days), active: true } });
          setCode('');
          setValue('');
        }} />
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({ flex: { flex: 1 } });
