// app/(tabs)/_layout.tsx
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: '#1A1A35',
                    borderTopColor: '#2A2A50',
                    borderTopWidth: 1,
                    paddingBottom: 8,
                    height: 60,
                },
                tabBarActiveTintColor: '#9D97FF',
                tabBarInactiveTintColor: '#5A5A80',
                tabBarLabelStyle: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
            }}
        >
            <Tabs.Screen
                name="home"
                options={{
                    title: 'Tasks',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="checkmark-circle-outline" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="completed"
                options={{
                    title: 'Done',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="trophy-outline" size={size} color={color} />
                    ),
                }}
            />
        </Tabs>
    );
}
