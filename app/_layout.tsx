// app/_layout.tsx
import '../global.css';
import React, { useEffect, useRef } from 'react';
import { Stack, router } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import * as Notifications from 'expo-notifications';
import { AppState, AppStateStatus, Platform } from 'react-native';
import { useStore } from '../src/store/useStore';
import {
  requestNotificationPermission,
  registerNotificationCategories,
  checkAndAlertDeadlines,
} from '../src/utils/notificationService';

SplashScreen.preventAutoHideAsync();

// Show alerts when app is foregrounded
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function RootLayout() {
  const { loadFromStorage, tasks, assistantName } = useStore();
  const appState = useRef(AppState.currentState);
  const responseListener = useRef<Notifications.Subscription>();

  useEffect(() => {
    const init = async () => {
      await loadFromStorage();

      // Notifications + TTS only on native
      if (Platform.OS !== 'web') {
        await requestNotificationPermission();
        await registerNotificationCategories();

        // Handle notification tap → open task detail
        responseListener.current =
          Notifications.addNotificationResponseReceivedListener((response) => {
            const data = response.notification.request.content.data as any;
            const taskId = data?.taskId;
            const actionId = response.actionIdentifier;

            if (actionId === 'mark_done' && taskId) {
              useStore.getState().completeTask(taskId);
            } else if (taskId && actionId === Notifications.DEFAULT_ACTION_IDENTIFIER) {
              router.push(`/task/${taskId}`);
            }
          });

        // Re-check deadlines when app comes to foreground
        const sub = AppState.addEventListener('change', (next: AppStateStatus) => {
          if (appState.current.match(/inactive|background/) && next === 'active') {
            const s = useStore.getState();
            checkAndAlertDeadlines(s.tasks, s.assistantName);
          }
          appState.current = next;
        });

        return () => {
          sub.remove();
          responseListener.current?.remove();
        };
      }
    };

    init().finally(() => SplashScreen.hideAsync());
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#0F0F23' },
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="add-task"
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="task/[id]"
            options={{ animation: 'slide_from_right' }}
          />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}