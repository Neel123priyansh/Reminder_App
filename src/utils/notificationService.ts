// src/utils/notificationService.ts
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Speech from 'expo-speech';
import * as Device from 'expo-device';
import { Task } from '../store/useStore';
import { format } from 'date-fns';

// ─── Permission & Channel Setup ───────────────────────────────────────────────
export const requestNotificationPermission = async (): Promise<boolean> => {
    if (Platform.OS === 'web') return false;
    if (!Device.isDevice) {
        console.warn('Push notifications only work on physical devices.');
        return false;
    }

    const { status: existing } = await Notifications.getPermissionsAsync();
    const { status } = existing === 'granted'
        ? { status: existing }
        : await Notifications.requestPermissionsAsync();

    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('task_reminders', {
            name: 'Task Reminders',
            importance: Notifications.AndroidImportance.HIGH,
            vibrationPattern: [0, 300, 200, 300],
            lightColor: '#6C63FF',
        });
        await Notifications.setNotificationChannelAsync('urgent_deadline', {
            name: 'Urgent Deadline Alerts',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 500, 200, 500, 200, 500],
            lightColor: '#FF4757',
            bypassDnd: true,
        });
    }

    return status === 'granted';
};

export const registerNotificationCategories = async () => {
    if (Platform.OS === 'web') return;
    await Notifications.setNotificationCategoryAsync('task_reminder', [
        {
            identifier: 'mark_done',
            buttonTitle: '✅ Mark Done',
            options: { opensAppToForeground: true },
        },
        {
            identifier: 'snooze',
            buttonTitle: '⏰ Snooze 15min',
            options: { opensAppToForeground: false },
        },
    ]);
};

// ─── Reminder Time Generator ──────────────────────────────────────────────────
export const generateReminderTimes = (deadline: Date): Date[] => {
    const now = new Date();
    const deadlineMs = deadline.getTime();
    const nowMs = now.getTime();
    const total = deadlineMs - nowMs;

    if (total <= 0) return [];

    const reminders: Date[] = [];

    if (total > 24 * 60 * 60 * 1000) {
        [0.2, 0.4, 0.6, 0.8].forEach((r) => reminders.push(new Date(nowMs + total * r)));
    } else if (total > 60 * 60 * 1000) {
        [0.25, 0.5, 0.75, 0.9].forEach((r) => reminders.push(new Date(nowMs + total * r)));
    } else {
        const step = Math.min(10 * 60 * 1000, total / 4);
        for (let i = 1; i <= 4; i++) {
            const t = new Date(nowMs + step * i);
            if (t < deadline) reminders.push(t);
        }
    }

    // Final urgent: 30 min before (or 10% of total)
    const urgentTime = new Date(deadlineMs - Math.min(30 * 60 * 1000, total * 0.1));
    if (urgentTime > now && !reminders.find((r) => Math.abs(r.getTime() - urgentTime.getTime()) < 60_000)) {
        reminders.push(urgentTime);
    }

    return reminders.sort((a, b) => a.getTime() - b.getTime());
};

// ─── Schedule Notifications ───────────────────────────────────────────────────
export const scheduleTaskNotifications = async (
    task: Task,
    assistantName: string
): Promise<string[]> => {
    if (Platform.OS === 'web') return [];

    const messages = [
        `🔔 Hey Boss! Don't forget: "${task.title}" is waiting for you.`,
        `⚡ Reminder: "${task.title}" needs your attention!`,
        `📋 Task check-in: "${task.title}" — you're on it, Boss!`,
        `🚨 Heads up! "${task.title}" deadline is approaching.`,
        `⏰ Final reminder: "${task.title}" is almost due!`,
    ];

    const ids: string[] = [];
    const now = new Date();

    for (let i = 0; i < task.reminderTimes.length; i++) {
        const triggerDate = new Date(task.reminderTimes[i]);
        if (triggerDate <= now) continue;

        const isUrgent = i === task.reminderTimes.length - 1;
        const body = isUrgent
            ? `⚠️ Boss! Your task "${task.title}" deadline is almost here! Due: ${format(new Date(task.deadline), 'hh:mm a')}`
            : messages[i % messages.length];

        try {
            const id = await Notifications.scheduleNotificationAsync({
                identifier: `${task.id}_r${i}`,
                content: {
                    title: isUrgent ? `🚨 ${assistantName} — URGENT` : `📋 ${assistantName} — Reminder`,
                    body,
                    sound: true,
                    data: { taskId: task.id, isUrgent },
                    categoryIdentifier: 'task_reminder',
                    ...(Platform.OS === 'android' && {
                        channelId: isUrgent ? 'urgent_deadline' : 'task_reminders',
                    }),
                },
                trigger: { date: triggerDate } as Notifications.DateTriggerInput,
            });
            ids.push(id);
        } catch (e) {
            console.error(`Failed to schedule notification ${i}:`, e);
        }
    }

    return ids;
};

// ─── Cancel Notifications ─────────────────────────────────────────────────────
export const cancelTaskNotifications = async (ids: string[]) => {
    if (Platform.OS === 'web') return;
    for (const id of ids) {
        try {
            await Notifications.cancelScheduledNotificationAsync(id);
        } catch { }
    }
};

// ─── TTS ──────────────────────────────────────────────────────────────────────
export const speakMessage = (message: string) => {
    try {
        Speech.speak(message, {
            language: 'en-US',
            pitch: 1.0,
            rate: Platform.OS === 'ios' ? 0.52 : 0.95,
        });
    } catch (e) {
        console.error('speakMessage error:', e);
    }
};

export const speakDeadlineAlert = (task: Task, _assistantName: string) => {
    const timeStr = format(new Date(task.deadline), 'hh:mm a');
    const text = `Boss! Your task ${task.title} is due at ${timeStr}. Please complete it now!`;
    try {
        Speech.speak(text, {
            language: 'en-US',
            pitch: 1.1,
            rate: Platform.OS === 'ios' ? 0.50 : 0.9,
        });
    } catch (e) {
        console.error('speakDeadlineAlert error:', e);
    }
};

// ─── Deadline Poller ──────────────────────────────────────────────────────────
export const checkAndAlertDeadlines = (tasks: Task[], assistantName: string) => {
    const now = new Date();
    const thirtyMin = 30 * 60 * 1000;
    for (const task of tasks) {
        if (task.completed) continue;
        const diff = new Date(task.deadline).getTime() - now.getTime();
        if (diff > 0 && diff <= thirtyMin) {
            speakDeadlineAlert(task, assistantName);
        }
    }
};