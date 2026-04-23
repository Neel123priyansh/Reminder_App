// app/(tabs)/home.tsx
import React, { useEffect, useRef, useCallback } from 'react';
import {
    View, Text, ScrollView, TouchableOpacity,
    RefreshControl, AppState, AppStateStatus, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { isPast, isToday } from 'date-fns';
import { useStore, Task } from '../../src/store/useStore';
import {
    checkAndAlertDeadlines,
    speakMessage,
    cancelTaskNotifications,
} from '../../src/utils/notificationService';
import TaskCard from '../../src/components/TaskCard';
import AssistantHeader from '../../src/components/AssistantHeader';

// Always coerce task deadline to a real Date — storage returns ISO strings
const toDate = (task: Task) => new Date(task.deadline);

export default function HomeScreen() {
    const { tasks, assistantName, completeTask, deleteTask } = useStore();
    const [refreshing, setRefreshing] = React.useState(false);
    const appState = useRef(AppState.currentState);
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
        checkAndAlertDeadlines(tasks, assistantName);

        const sub = AppState.addEventListener('change', (next: AppStateStatus) => {
            if (appState.current.match(/inactive|background/) && next === 'active') {
                checkAndAlertDeadlines(tasks, assistantName);
            }
            appState.current = next;
        });

        const interval = setInterval(
            () => checkAndAlertDeadlines(tasks, assistantName),
            5 * 60 * 1000
        );

        return () => {
            sub.remove();
            clearInterval(interval);
        };
    }, [tasks]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        checkAndAlertDeadlines(tasks, assistantName);
        setRefreshing(false);
    }, [tasks, assistantName]);

    const activeTasks = tasks.filter((t) => !t.completed);
    const overdueTasks = activeTasks.filter((t) => isPast(toDate(t)));
    const todayTasks = activeTasks.filter((t) => isToday(toDate(t)) && !isPast(toDate(t)));
    const upcomingTasks = activeTasks.filter((t) => !isToday(toDate(t)) && !isPast(toDate(t)));
    const completedTasks = tasks.filter((t) => t.completed);

    const handleComplete = (task: Task) => {
        completeTask(task.id);
        cancelTaskNotifications(task.notificationIds);
        speakMessage(`Great job Boss! Task "${task.title}" marked as complete. Keep it up!`);
    };

    const handleDelete = (task: Task) => {
        deleteTask(task.id);
        cancelTaskNotifications(task.notificationIds);
    };

    return (
        <View style={{ flex: 1, backgroundColor: '#0F0F23' }}>
            <StatusBar style="light" />
            <AssistantHeader
                onAddTask={() => router.push('/add-task')}
                taskCount={activeTasks.length}
            />

            <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
                <ScrollView
                    style={{ flex: 1 }}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 100 }}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor="#6C63FF"
                            colors={['#6C63FF']}
                        />
                    }
                >
                    <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20, gap: 12 }}>
                        <StatBadge label="Active" count={activeTasks.length} color="#6C63FF" icon="⚡" />
                        <StatBadge label="Overdue" count={overdueTasks.length} color="#FF4757" icon="🚨" />
                        <StatBadge label="Done" count={completedTasks.length} color="#2ED573" icon="✅" />
                    </View>

                    {activeTasks.length === 0 && (
                        <View style={{ alignItems: 'center', marginTop: 64, paddingHorizontal: 40 }}>
                            <Text style={{ fontSize: 64, marginBottom: 16 }}>🌟</Text>
                            <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 8, textAlign: 'center' }}>
                                All Clear, Boss!
                            </Text>
                            <Text style={{ color: '#A0A0C0', textAlign: 'center', fontSize: 14, lineHeight: 20 }}>
                                No active tasks. Tap + to add one and I will remind you!
                            </Text>
                            <TouchableOpacity
                                onPress={() => router.push('/add-task')}
                                style={{ marginTop: 32, paddingHorizontal: 32, paddingVertical: 12, borderRadius: 16, backgroundColor: '#6C63FF33', borderWidth: 1, borderColor: '#6C63FF' }}
                            >
                                <Text style={{ color: '#9D97FF', fontWeight: '700', letterSpacing: 2 }}>+ ADD TASK</Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    {overdueTasks.length > 0 && (
                        <TaskSection
                            title="OVERDUE" color="#FF4757" tasks={overdueTasks}
                            onComplete={handleComplete} onDelete={handleDelete}
                            onPress={(t) => router.push(`/task/${t.id}`)}
                        />
                    )}
                    {todayTasks.length > 0 && (
                        <TaskSection
                            title="TODAY" color="#6C63FF" tasks={todayTasks}
                            onComplete={handleComplete} onDelete={handleDelete}
                            onPress={(t) => router.push(`/task/${t.id}`)}
                        />
                    )}
                    {upcomingTasks.length > 0 && (
                        <TaskSection
                            title="UPCOMING" color="#9D97FF" tasks={upcomingTasks}
                            onComplete={handleComplete} onDelete={handleDelete}
                            onPress={(t) => router.push(`/task/${t.id}`)}
                        />
                    )}
                </ScrollView>
            </Animated.View>

            <TouchableOpacity
                onPress={() => router.push('/add-task')}
                style={{
                    position: 'absolute', bottom: 28, right: 24,
                    width: 62, height: 62, borderRadius: 31, overflow: 'hidden',
                    shadowColor: '#6C63FF', shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.6, shadowRadius: 12, elevation: 12,
                }}
            >
                <LinearGradient
                    colors={['#8B7FF0', '#6C63FF']}
                    style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
                >
                    <Text style={{ fontSize: 30, color: '#fff', fontWeight: '300', marginTop: -2 }}>+</Text>
                </LinearGradient>
            </TouchableOpacity>
        </View>
    );
}

function StatBadge({ label, count, color, icon }: {
    label: string; count: number; color: string; icon: string;
}) {
    return (
        <View style={{
            flex: 1, backgroundColor: `${color}18`,
            borderWidth: 1, borderColor: `${color}44`,
            borderRadius: 16, padding: 16, alignItems: 'center',
        }}>
            <Text style={{ fontSize: 20 }}>{icon}</Text>
            <Text style={{ color: '#fff', fontSize: 22, fontWeight: '700', marginTop: 4 }}>{count}</Text>
            <Text style={{ color, fontSize: 11, marginTop: 2 }}>{label}</Text>
        </View>
    );
}

function TaskSection({ title, color, tasks, onComplete, onDelete, onPress }: {
    title: string;
    color: string;
    tasks: Task[];
    onComplete: (t: Task) => void;
    onDelete: (t: Task) => void;
    onPress: (t: Task) => void;
}) {
    return (
        <View style={{ paddingHorizontal: 20, marginBottom: 24 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                <View style={{ width: 3, height: 16, borderRadius: 2, backgroundColor: color, marginRight: 8 }} />
                <Text style={{ color, fontSize: 11, fontWeight: '800', letterSpacing: 2 }}>{title}</Text>
                <Text style={{ color: '#5A5A80', fontSize: 11, marginLeft: 8 }}>({tasks.length})</Text>
            </View>
            {tasks.map((task) => (
                <TaskCard
                    key={task.id}
                    task={task}
                    onComplete={() => onComplete(task)}
                    onDelete={() => onDelete(task)}
                    onPress={() => onPress(task)}
                />
            ))}
        </View>
    );
}