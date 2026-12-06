import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts } from '@/theme/fonts';
import { colors, WIDE_BREAKPOINT } from '@/theme/tokens';

/**
 * The four main sections of the app.
 *
 * Responsive behaviour:
 * - Phone (narrow): tab bar along the bottom, where thumbs reach.
 * - Tablet/laptop (wide): the same tabs become a sidebar on the left.
 * useWindowDimensions() re-renders when the window resizes or the
 * tablet rotates, so the layout switches automatically.
 */
const TABS = [
  { name: 'index', title: 'Home', icon: 'home' },
  { name: 'progress', title: 'Progress', icon: 'bar-chart' },
  { name: 'memories', title: 'Memories', icon: 'images' },
  { name: 'settings', title: 'Settings', icon: 'settings' },
];

export default function TabLayout() {
  const { width } = useWindowDimensions();
  const isWide = width >= WIDE_BREAKPOINT;
  // Space taken by the phone's gesture bar / home indicator at the bottom.
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarPosition: isWide ? 'left' : 'bottom',
        tabBarVariant: isWide ? 'material' : 'uikit',
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarActiveBackgroundColor: isWide ? colors.primaryTint : undefined,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          // The default bottom bar (49px) is too short for our font's labels,
          // and the default sidebar is wider than we need.
          ...(isWide ? { width: 240, minWidth: 0 } : {
                height: 68 + insets.bottom,
                paddingTop: 8,
                borderTopLeftRadius: 24,
                borderTopRightRadius: 24,
              }),
        },
        // An explicit lineHeight stops letters like "g" and "y" being clipped.
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons
                name={focused ? tab.icon : `${tab.icon}-outline`}
                size={size}
                color={color}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
