import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BottomTabBarProps, BottomTabHeaderProps, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { color, shadow } from '../theme';
import { T } from '../components/ui';
import { Icon, IconName } from '../components/images';
import { openingLine } from '../logic/schedule';
import { isFinished } from '../logic/orders';
import { TabBar } from './TabBar';
import { MAX_WIDTH, useLayout } from '../components/layout';
import { CustomerTabs, OwnerTabs, RootStack } from './types';
import { useNow, useStore } from '../store/Store';
import RolesScreen from '../screens/RolesScreen';
import MenuScreen from '../screens/customer/MenuScreen';
import SearchScreen from '../screens/customer/SearchScreen';
import ItemScreen from '../screens/customer/ItemScreen';
import BasketScreen from '../screens/customer/BasketScreen';
import CheckoutScreen from '../screens/customer/CheckoutScreen';
import TrackScreen from '../screens/customer/TrackScreen';
import MyOrdersScreen from '../screens/customer/MyOrdersScreen';
import AccountScreen from '../screens/customer/AccountScreen';
import KitchenScreen from '../screens/kitchen/KitchenScreen';
import TodayScreen from '../screens/owner/TodayScreen';
import OwnerOrdersScreen from '../screens/owner/OwnerOrdersScreen';
import OwnerOrderScreen from '../screens/owner/OwnerOrderScreen';
import OwnerMenuScreen from '../screens/owner/OwnerMenuScreen';
import EditProductScreen from '../screens/owner/EditProductScreen';
import ReportsScreen from '../screens/owner/ReportsScreen';
import SettingsScreen from '../screens/owner/SettingsScreen';
import PromotionsScreen from '../screens/owner/PromotionsScreen';

const Stack = createNativeStackNavigator<RootStack>();
const Customer = createBottomTabNavigator<CustomerTabs>();
const Owner = createBottomTabNavigator<OwnerTabs>();

const CUSTOMER_ICONS: Record<keyof CustomerTabs, IconName> = {
  Home: 'home', Search: 'search', Basket: 'bag', Orders: 'bell', Account: 'person',
};
const OWNER_ICONS: Record<keyof OwnerTabs, IconName> = {
  Today: 'home', Orders: 'receipt', Menu: 'restaurant', Reports: 'chart', Settings: 'settings',
};

const CustomerBar = (props: BottomTabBarProps) => {
  const { state } = useStore();
  return (
    <TabBar
      {...props}
      icons={CUSTOMER_ICONS}
      badges={{
        Basket: state.basket.reduce((n, l) => n + l.qty, 0),
        Orders: state.orders.filter(o => o.mine && !isFinished(o)).length,
      }}
    />
  );
};
const OwnerBar = (props: BottomTabBarProps) => {
  const { state } = useStore();
  return (
    <TabBar {...props} icons={OWNER_ICONS} badges={{ Orders: state.orders.filter(o => o.status === 'received').length }} />
  );
};
const renderCustomerBar = (props: BottomTabBarProps) => <CustomerBar {...props} />;
const renderOwnerBar = (props: BottomTabBarProps) => <OwnerBar {...props} />;

/** Page title, with the way back to the demo switcher. */
const TopBar = ({ title, hint, wide }: { title: string; hint: string; wide: boolean }) => {
  const { insets, compact, left, right } = useLayout();
  const maxWidth = (wide ? MAX_WIDTH.list : MAX_WIDTH.form) + left + right;
  const nav = useNavigation();
  return (
    <View style={s.topBack}>
    <View style={[s.top, { paddingTop: insets.top + 8, paddingLeft: left, paddingRight: right, maxWidth }]}>
      <View style={s.flex}>
        <T kind="small" lines={1}>{hint}</T>
        <T kind="title" lines={1} style={[s.title, compact && s.titleSmall]}>{title}</T>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Switch" onPress={() => nav.navigate('Roles')} style={({ pressed }) => [s.switch, pressed && s.pressed]}>
        <Icon name="swap" size={18} tint={color.ink} />
        {compact ? null : <Text maxFontSizeMultiplier={1.3} style={s.switchText}>Switch</Text>}
      </Pressable>
    </View>
    </View>
  );
};

const CustomerTop = ({ route }: BottomTabHeaderProps) => {
  const { state } = useStore();
  const now = useNow();
  const titles: Record<string, string> = { Home: 'Bombay Kebab House', Search: 'Find a dish', Basket: 'Your basket', Orders: 'Your orders', Account: 'Your account' };
  return <TopBar title={titles[route.name]} hint={openingLine(state.settings, now)} wide={['Home', 'Search'].includes(route.name)} />;
};
const OwnerTop = ({ route }: BottomTabHeaderProps) => <TopBar title={route.name} hint="Bombay Kebab House, owner" wide={route.name !== 'Settings'} />;
const renderCustomerTop = (props: BottomTabHeaderProps) => <CustomerTop {...props} />;
const renderOwnerTop = (props: BottomTabHeaderProps) => <OwnerTop {...props} />;

const CustomerArea = () => (
  <Customer.Navigator tabBar={renderCustomerBar} screenOptions={{ header: renderCustomerTop }}>
    <Customer.Screen name="Home" component={MenuScreen} />
    <Customer.Screen name="Search" component={SearchScreen} />
    <Customer.Screen name="Basket" component={BasketScreen} />
    <Customer.Screen name="Orders" component={MyOrdersScreen} />
    <Customer.Screen name="Account" component={AccountScreen} />
  </Customer.Navigator>
);

const OwnerArea = () => (
  <Owner.Navigator tabBar={renderOwnerBar} screenOptions={{ header: renderOwnerTop }}>
    <Owner.Screen name="Today" component={TodayScreen} />
    <Owner.Screen name="Orders" component={OwnerOrdersScreen} />
    <Owner.Screen name="Menu" component={OwnerMenuScreen} />
    <Owner.Screen name="Reports" component={ReportsScreen} />
    <Owner.Screen name="Settings" component={SettingsScreen} />
  </Owner.Navigator>
);

const orderTitle = (id: string, orders: { id: string; number: number }[]) =>
  `Order #${orders.find(o => o.id === id)?.number ?? ''}`;

export default function Navigation() {
  const { state } = useStore();
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: color.page },
          headerTintColor: color.ink,
          headerShadowVisible: false,
          headerTitleStyle: { fontWeight: '700' },
          headerBackButtonDisplayMode: 'minimal',
        }}>
        <Stack.Screen name="Roles" component={RolesScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Customer" component={CustomerArea} options={{ headerShown: false }} />
        <Stack.Screen name="Item" component={ItemScreen} options={{ title: 'Your choice' }} />
        <Stack.Screen name="Checkout" component={CheckoutScreen} />
        <Stack.Screen name="Track" component={TrackScreen} options={({ route }) => ({ title: orderTitle(route.params.orderId, state.orders) })} />
        <Stack.Screen name="Kitchen" component={KitchenScreen} />
        <Stack.Screen name="Owner" component={OwnerArea} options={{ headerShown: false }} />
        <Stack.Screen name="OwnerOrder" component={OwnerOrderScreen} options={({ route }) => ({ title: orderTitle(route.params.orderId, state.orders) })} />
        <Stack.Screen name="EditProduct" component={EditProductScreen} options={({ route }) => ({ title: route.params.productId ? 'Edit product' : 'New product' })} />
        <Stack.Screen name="Promotions" component={PromotionsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  title: { fontSize: 23, lineHeight: 29 },
  titleSmall: { fontSize: 21 },
  topBack: { backgroundColor: color.page },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 8, width: '100%', alignSelf: 'center' },
  switch: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 14, borderRadius: 22, backgroundColor: color.card, boxShadow: shadow.card },
  switchText: { color: color.ink, fontSize: 14, fontWeight: '600' },
  pressed: { opacity: 0.7 },
});
