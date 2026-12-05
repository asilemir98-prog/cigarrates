import { useLang } from '@/lib/i18n';
import { Tabs } from 'expo-router';
import { Home, Wind, TrendingUp, Settings } from 'lucide-react-native';
import { colors } from '@/lib/theme';

export default function TabLayout() {
  const { L } = useLang();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.bgAlt,
          borderTopColor: colors.border,
          borderTopWidth: 1,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.faint,
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: L('Home', 'Ana Sayfa'),
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="sos"
        options={{
          title: L('Craving SOS', 'İstek SOS'),
          tabBarIcon: ({ color, size }) => <Wind size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: L('Progress', 'İlerleme'),
          tabBarIcon: ({ color, size }) => <TrendingUp size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: L('Settings', 'Ayarlar'),
          tabBarIcon: ({ color, size }) => <Settings size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
