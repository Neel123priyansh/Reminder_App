// src/store/useStore.ts
import { create } from 'zustand';
import { Platform } from 'react-native';

export interface Task {
    id: string;
    title: string;
    description?: string;
    deadline: Date;
    reminderTimes: Date[];
    completed: boolean;
    createdAt: Date;
    priority: 'low' | 'medium' | 'high';
    notificationIds: string[];
}

interface AppStore {
    assistantName: string;
    tasks: Task[];
    isOnboarded: boolean;
    setAssistantName: (name: string) => void;
    addTask: (task: Task) => void;
    updateTask: (id: string, task: Partial<Task>) => void;
    deleteTask: (id: string) => void;
    completeTask: (id: string) => void;
    loadFromStorage: () => Promise<void>;
    saveToStorage: () => Promise<void>;
}

// ─── Safe storage helpers (web-safe) ─────────────────────────────────────────
const STORAGE_KEY = '@taskassistant_data';

const storageGet = async (key: string): Promise<string | null> => {
    try {
        if (Platform.OS === 'web') {
            if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') return null;
            return window.localStorage.getItem(key);
        }
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        return await AsyncStorage.getItem(key);
    } catch {
        return null;
    }
};

const storageSet = async (key: string, value: string): Promise<void> => {
    try {
        if (Platform.OS === 'web') {
            if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') return;
            window.localStorage.setItem(key, value);
            return;
        }
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        await AsyncStorage.setItem(key, value);
    } catch {
        // silently fail — storage unavailable
    }
};

// ─── Store ───────────────────────────────────────────────────────────────────
export const useStore = create<AppStore>((set, get) => ({
    assistantName: '',
    tasks: [],
    isOnboarded: false,

    setAssistantName: (name) => {
        set({ assistantName: name, isOnboarded: true });
        get().saveToStorage();
    },

    addTask: (task) => {
        set((state) => ({ tasks: [task, ...state.tasks] }));
        get().saveToStorage();
    },

    updateTask: (id, updatedTask) => {
        set((state) => ({
            tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updatedTask } : t)),
        }));
        get().saveToStorage();
    },

    deleteTask: (id) => {
        set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }));
        get().saveToStorage();
    },

    completeTask: (id) => {
        set((state) => ({
            tasks: state.tasks.map((t) => (t.id === id ? { ...t, completed: true } : t)),
        }));
        get().saveToStorage();
    },

    loadFromStorage: async () => {
        try {
            const data = await storageGet(STORAGE_KEY);
            if (!data) return;
            const parsed = JSON.parse(data);
            const tasks = (parsed.tasks || []).map((t: any) => ({
                ...t,
                deadline: new Date(t.deadline),
                createdAt: new Date(t.createdAt),
                reminderTimes: (t.reminderTimes || []).map((r: string) => new Date(r)),
            }));
            set({
                assistantName: parsed.assistantName || '',
                isOnboarded: parsed.isOnboarded || false,
                tasks,
            });
        } catch (e) {
            console.error('loadFromStorage error:', e);
        }
    },

    saveToStorage: async () => {
        try {
            const { assistantName, isOnboarded, tasks } = get();
            await storageSet(STORAGE_KEY, JSON.stringify({ assistantName, isOnboarded, tasks }));
        } catch (e) {
            console.error('saveToStorage error:', e);
        }
    },
}));