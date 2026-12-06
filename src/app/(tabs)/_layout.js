import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts } from '@/theme/fonts';
import { colors } from '@/theme/tokens';

/** The four main sections of the app, as a tab bar along the bottom. */
const TABS = [
  { name: 'index', title: 'Home', icon: 'home' },
  { name: 'progress', title: 'Progress', icon: 'bar-chart' },
  { name: 'memories', title: 'Memories', icon: 'images' },
  { name: 'settings', title: 'Settings', icon: 'settings' },
];

export default function TabLayout() {
  // Space taken by the phone's gesture bar at the bottom of the screen.
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          // The default bar (49px) is too short for our labels.
          height: 68 + insets.bottom,
          paddingTop: 8,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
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
              <Ionicons name={focused ? tab.icon : `${tab.icon}-outline`} size={size} color={color} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
