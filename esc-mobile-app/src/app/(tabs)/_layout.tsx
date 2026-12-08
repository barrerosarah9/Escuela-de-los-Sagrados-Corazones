import { Tabs } from 'expo-router';
import { Platform } from 'react-native';
import { EncabezadoPestana } from '../../components/encabezado-pestana';
import { TabIcon } from '../../components/tab-icon';
import { colors, fonts } from '../../theme';

const esIos = Platform.OS === 'ios';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        header: ({ options }) => <EncabezadoPestana titulo={options.title ?? ''} />,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarLabelStyle: {
          fontFamily: fonts.sansSemiBold,
          fontSize: 12,
          marginTop: esIos ? 2 : 0,
        },
        tabBarItemStyle: esIos ? { paddingTop: 6 } : undefined,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border,
          borderTopWidth: 1,
        },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          header: () => <EncabezadoPestana titulo="Inicio" marca />,
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name={focused ? 'home' : 'home-outline'} color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="oracion"
        options={{
          title: 'Oración',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name={focused ? 'heart' : 'heart-outline'} color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="tienda"
        options={{
          title: 'Tienda',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name={focused ? 'bag-handle' : 'bag-handle-outline'}
              color={color}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name={focused ? 'person' : 'person-outline'} color={color} focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}
