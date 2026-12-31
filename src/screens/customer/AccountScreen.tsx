import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Card, Field, Row, Screen, T } from '../../components/ui';
import { useStore } from '../../store/Store';
import { findZone } from '../../logic/pricing';
import { SUPPORT_PHONE } from '../../data/seed';
import { color } from '../../theme';

const DEMO_CODE = '1234';

const SignIn = () => {
  const { dispatch } = useStore();
  const [contact, setContact] = useState('');
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const valid = /^\S+@\S+\.\S+$/.test(contact.trim()) || /^[+\d][\d\s]{9,}$/.test(contact.trim());
  return (
    <Card>
      <T kind="heading">Sign in or register</T>
      <T kind="small">You can also check out as a guest. In this demo, any email or number opens a sample account.</T>
      {!sent ? (
        <>
          <Field label="Email or mobile number" autoCapitalize="none" value={contact} onChangeText={setContact} error={error} />
          <Button label="Send code" onPress={() => {
            setError(valid ? null : 'Enter a valid email or mobile number.');
            setSent(valid);
          }} />
        </>
      ) : (
        <>
          <Field label={`Verification code (demo code is ${DEMO_CODE})`} keyboardType="number-pad" maxLength={4} value={code} onChangeText={setCode} error={error} />
          <Button label="Verify" onPress={() => (code === DEMO_CODE ? dispatch({ type: 'signIn' }) : setError('That code isn’t right. Try again.'))} />
          <Button kind="outline" label="Use a different email or number" onPress={() => { setSent(false); setError(null); }} />
        </>
      )}
    </Card>
  );
};

const NewAddress = ({ onDone }: { onDone: () => void }) => {
  const { state, dispatch } = useStore();
  const [label, setLabel] = useState('');
  const [line1, setLine1] = useState('');
  const [postcode, setPostcode] = useState('');
  const [instructions, setInstructions] = useState('');
  const inZone = !!findZone(postcode, state.settings.zones);
  return (
    <View style={s.form}>
      <Field label="Name for this address" placeholder="Home" value={label} onChangeText={setLabel} />
      <Field label="Address" value={line1} onChangeText={setLine1} />
      <Field label="Postcode" autoCapitalize="characters" value={postcode} onChangeText={setPostcode} error={postcode.length > 4 && !inZone ? 'Outside our delivery area.' : null} />
      <Field label="Flat, door or buzzer (optional)" value={instructions} onChangeText={setInstructions} />
      <Row>
        <Button small style={s.flex} label="Save address" disabled={!label.trim() || !line1.trim() || !inZone} onPress={() => {
          dispatch({ type: 'profile', patch: { addresses: [...state.profile.addresses, { id: `a${Date.now()}`, label: label.trim(), line1: line1.trim(), postcode: postcode.trim().toUpperCase(), instructions: instructions.trim() }] } });
          onDone();
        }} />
        <Button small style={s.flex} kind="outline" label="Cancel" onPress={onDone} />
      </Row>
    </View>
  );
};

export default function AccountScreen() {
  const { state, dispatch } = useStore();
  const { profile } = state;
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState(false);
  return (
    <Screen>
      {profile.signedIn ? (
        <Row>
          <View style={s.avatar}><T kind="title" tone={color.brand}>{profile.name.charAt(0)}</T></View>
          <T kind="heading">Hello, {profile.name.split(' ')[0]}</T>
        </Row>
      ) : null}
      {!profile.signedIn ? <SignIn /> : (
        <>
          <Card>
            <T kind="heading">Your details</T>
            <Field label="Name" value={profile.name} onChangeText={name => dispatch({ type: 'profile', patch: { name } })} />
            <Field label="Phone" keyboardType="phone-pad" value={profile.phone} onChangeText={phone => dispatch({ type: 'profile', patch: { phone } })} />
          </Card>
          <Card>
            <T kind="heading">Saved addresses</T>
            {profile.addresses.map(a => (
              <Row key={a.id}>
                <View style={s.flex}>
                  <T kind="strong">{a.label}</T>
                  <T kind="small">{a.line1}, {a.postcode}</T>
                </View>
                <Button small kind="danger" label="Remove" onPress={() => dispatch({ type: 'profile', patch: { addresses: profile.addresses.filter(x => x.id !== a.id) } })} />
              </Row>
            ))}
            {adding ? <NewAddress onDone={() => setAdding(false)} /> : <Button small kind="outline" label="Add address" onPress={() => setAdding(true)} />}
          </Card>
          <Button kind="outline" label="Sign out" onPress={() => dispatch({ type: 'signOut' })} />
          {deleting ? (
            <Card>
              <T kind="strong">Delete your account?</T>
              <T>Your details, addresses and favourites will be removed.</T>
              <Button kind="danger" label="Delete account" onPress={() => dispatch({ type: 'signOut' })} />
              <Button kind="outline" label="Keep account" onPress={() => setDeleting(false)} />
            </Card>
          ) : <Button kind="danger" label="Delete account" onPress={() => setDeleting(true)} />}
        </>
      )}
      <Card>
        <T kind="heading">Need help?</T>
        <T tone={color.inkSoft}>Call the shop on {SUPPORT_PHONE} (sample number).</T>
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({ flex: { flex: 1 }, form: { gap: 8 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: color.brandSoft, alignItems: 'center', justifyContent: 'center' } });
