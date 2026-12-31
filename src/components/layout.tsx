import React, { Children, ComponentRef, ReactNode, RefObject, useEffect, useState } from 'react';
import { Keyboard, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Widest a page gets. Forms stay narrow; lists may use the extra room. */
export const MAX_WIDTH = { form: 760, list: 1080 };
const EDGE = 16;
const GAP = 10;

/** One place that decides how the app adapts to the window. */
export const useLayout = () => {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return {
    width,
    insets,
    /** Small phones, such as 320 to 379 wide. */
    compact: width < 380,
    /** Phones held sideways: too short for pinned bars and tall pictures. */
    short: height < 480,
    /** Room for two panes next to each other. */
    sideBySide: width >= 700 && width > height,
    /** Keeps content clear of notches and side navigation bars. */
    left: EDGE + insets.left,
    right: EDGE + insets.right,
  };
};

/** One column on phones, and as many as fit on tablets. Use on `wide` screens. */
export const Grid = ({ children, min = 340 }: { children: ReactNode; min?: number }) => {
  const { width, left, right } = useLayout();
  const room = Math.min(width, MAX_WIDTH.list + left + right) - left - right;
  const columns = Math.max(1, Math.floor((room + GAP) / (min + GAP)));
  const cell = Math.floor((room - GAP * (columns - 1)) / columns);
  return (
    <View style={s.grid}>
      {Children.toArray(children).map((child, i) => (
        <View key={i} style={{ width: cell }}>{child}</View>
      ))}
    </View>
  );
};

/**
 * How far the Android keyboard covers a view. Newer Android versions draw the
 * app behind the keyboard; older ones shrink the window, which gives 0 here.
 * iOS handles this in the ScrollView itself.
 */
export const useKeyboardOverlap = (ref: RefObject<ComponentRef<typeof View> | null>) => {
  const [overlap, setOverlap] = useState(0);
  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }
    const show = Keyboard.addListener('keyboardDidShow', e =>
      ref.current?.measureInWindow((_x, y, _w, h) =>
        setOverlap(Math.max(0, y + h - e.endCoordinates.screenY)),
      ),
    );
    const hide = Keyboard.addListener('keyboardDidHide', () => setOverlap(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, [ref]);
  return overlap;
};

/** True while the Android keyboard is up, so the tab bar can step aside. */
export const useAndroidKeyboardOpen = () => {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }
    const show = Keyboard.addListener('keyboardDidShow', () => setOpen(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return open;
};

const s = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
});
