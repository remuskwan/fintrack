import { Tabs } from 'expo-router'
import { Text } from 'react-native'

function TabIcon({ label, emoji }: { label: string; emoji: string }) {
  return <Text style={{ fontSize: 22 }}>{emoji}</Text>
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarStyle: {
          backgroundColor: '#0f172a',
          borderTopColor: '#1e293b',
          height: 88,
          paddingBottom: 20,
        },
        tabBarActiveTintColor: '#6366f1',
        tabBarInactiveTintColor: '#64748b',
        headerStyle: { backgroundColor: '#0f172a' },
        headerTintColor: '#f8fafc',
        headerShadowVisible: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ focused }) => <TabIcon label="Dashboard" emoji={focused ? '📊' : '📉'} />,
        }}
      />
      <Tabs.Screen
        name="transactions"
        options={{
          title: 'Transactions',
          tabBarIcon: ({ focused }) => <TabIcon label="Transactions" emoji={focused ? '💳' : '💸'} />,
        }}
      />
      <Tabs.Screen
        name="budgets"
        options={{
          title: 'Budgets',
          tabBarIcon: ({ focused }) => <TabIcon label="Budgets" emoji={focused ? '🎯' : '📋'} />,
        }}
      />
      <Tabs.Screen
        name="net-worth"
        options={{
          title: 'Net Worth',
          tabBarIcon: ({ focused }) => <TabIcon label="Net Worth" emoji={focused ? '💰' : '🏦'} />,
        }}
      />
      <Tabs.Screen
        name="accounts"
        options={{
          title: 'Accounts',
          tabBarIcon: ({ focused }) => <TabIcon label="Accounts" emoji={focused ? '🏛️' : '🏦'} />,
        }}
      />
    </Tabs>
  )
}
