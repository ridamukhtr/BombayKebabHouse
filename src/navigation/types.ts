import { NavigatorScreenParams } from '@react-navigation/native';

export type CustomerTabs = {
  Home: undefined;
  Search: { categoryId?: string } | undefined;
  Basket: undefined;
  Orders: undefined;
  Account: undefined;
};
export type OwnerTabs = {
  Today: undefined;
  Orders: undefined;
  Menu: undefined;
  Reports: undefined;
  Settings: undefined;
};

export type RootStack = {
  Roles: undefined;
  Customer: NavigatorScreenParams<CustomerTabs> | undefined;
  Item: { productId: string; lineId?: string };
  Checkout: undefined;
  Track: { orderId: string };
  Kitchen: undefined;
  Owner: NavigatorScreenParams<OwnerTabs> | undefined;
  OwnerOrder: { orderId: string };
  EditProduct: { productId?: string };
  Promotions: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStack {}
  }
}
