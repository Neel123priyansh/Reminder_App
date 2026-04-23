// app/task/[id].tsx
import React from 'react';
import {
    View, Text, ScrollView, TouchableOpacity, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { format, formatDistanceToNow, isPast } from 'date-fns';
import { useStore } from '../../src/store/useStore';
import {
    cancelTaskNotifications,
    speakMessage,
    speakDeadlineAlert,
} from '../../src/utils/notificationService';

export default function TaskDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { tasks, completeTask, deleteTask, assistantName } = useStore();
    const task = tasks.find((t) => t.id === id);

    if (!task) {
        return (
            <View style={{ flex: 1, backgroundColor: '#0F0F23', alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: '#fff', fontSize: 16 }}>Task not found.</Text>
                <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 16 }}>
                    <Text style={{ color: '#9D97FF' }}>← Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const deadline = new Date(task.deadline);
    const isOverdue = isPast(deadline) && !task.completed;
    const priorityColor = { low: '#2ED573', medium: '#FFD700', high: '#FF4757' }[task.priority];

    const handleComplete = () => {
        Alert.alert('✅ Complete Task?', `Mark "${task.title}" as done?`, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Complete',
                onPress: async () => {
                    completeTask(task.id);
                    await cancelTaskNotifications(task.notificationIds);
                    speakMessage(`Excellent work Boss! Task "${task.title}" is now complete. You're crushing it!`);
                    router.back();
                },
            },
        ]);
    };

    const handleDelete = () => {
        Alert.alert('🗑️ Delete Task?', `Remove "${task.title}" permanently?`, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete', style: 'destructive',
                onPress: async () => {
                    deleteTask(task.id);
                    await cancelTaskNotifications(task.notificationIds);
                    router.back();
                },
            },
        ]);
    };

    const statusColor = task.completed ? '#2ED573' : isOverdue ? '#FF4757' : '#6C63FF';
    const statusLabel = task.completed ? 'COMPLETED' : isOverdue ? 'OVERDUE' : 'ACTIVE';
    const statusIcon = task.completed ? '✅' : isOverdue ? '🚨' : '⚡';
    const statusSubtext = task.completed
        ? 'Task finished'
        : isOverdue
            ? `Overdue by ${formatDistanceToNow(deadline)}`
            : `Due in ${formatDistanceToNow(deadline)}`;

    return (
        <View style={{ flex: 1, backgroundColor: '#0F0F23' }}>
            <StatusBar style="light" />
            <SafeAreaView style={{ flex: 1 }}>
                {/* Header */}
                <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 }}>
                    <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 16, padding: 4 }}>
                        <Text style={{ color: '#9D97FF', fontSize: 16 }}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800', letterSpacing: 3, flex: 1 }}>TASK DETAIL</Text>
                    <TouchableOpacity onPress={handleDelete} style={{ padding: 4 }}>
                        <Text style={{ fontSize: 20 }}>🗑️</Text>
                    </TouchableOpacity>
                </View>

                <ScrollView style={{ flex: 1, paddingHorizontal: 20 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 50 }}>

                    {/* Status Banner */}
                    <View style={{ borderRadius: 16, padding: 16, marginBottom: 20, flexDirection: 'row', alignItems: 'center', backgroundColor: `${statusColor}22`, borderWidth: 1, borderColor: statusColor }}>
                        <Text style={{ fontSize: 24 }}>{statusIcon}</Text>
                        <View style={{ marginLeft: 12 }}>
                            <Text style={{ color: statusColor, fontWeight: '800', fontSize: 13, letterSpacing: 1 }}>{statusLabel}</Text>
                            <Text style={{ color: '#5A5A80', fontSize: 12 }}>{statusSubtext}</Text>
                        </View>
                    </View>

                    {/* Title Card */}
                    <View style={{ backgroundColor: '#1A1A35', borderRadius: 16, borderWidth: 1, borderColor: '#2A2A50', padding: 20, marginBottom: 16 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                            <View style={{ backgroundColor: `${priorityColor}22`, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 }}>
                                <Text style={{ color: priorityColor, fontSize: 10, fontWeight: '800' }}>{task.priority.toUpperCase()}</Text>
                            </View>
                        </View>
                        <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800', lineHeight: 28 }}>{task.title}</Text>
                        {task.description ? (
                            <Text style={{ color: '#A0A0C0', fontSize: 14, marginTop: 10, lineHeight: 20 }}>{task.description}</Text>
                        ) : null}
                    </View>

                    {/* Times */}
                    <View style={{ backgroundColor: '#1A1A35', borderRadius: 16, borderWidth: 1, borderColor: '#2A2A50', padding: 20, marginBottom: 16 }}>
                        <InfoRow icon="📅" label="Deadline" value={format(deadline, 'EEEE, MMM d yyyy • hh:mm a')} valueColor={isOverdue ? '#FF4757' : '#fff'} />
                        <InfoRow icon="🕐" label="Created" value={format(new Date(task.createdAt), 'MMM d yyyy • hh:mm a')} />
                    </View>

                    {/* Reminder Schedule */}
                    <View style={{ backgroundColor: '#1A1A35', borderRadius: 16, borderWidth: 1, borderColor: '#2A2A50', padding: 20, marginBottom: 16 }}>
                        <Text style={{ color: '#A0A0C0', fontSize: 11, fontWeight: '800', letterSpacing: 2, marginBottom: 12 }}>
                            🔔 REMINDER SCHEDULE ({task.reminderTimes.length})
                        </Text>
                        {task.reminderTimes.map((t, i) => {
                            const isLast = i === task.reminderTimes.length - 1;
                            const past = isPast(new Date(t));
                            return (
                                <View
                                    key={i}
                                    style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 9, borderBottomWidth: i < task.reminderTimes.length - 1 ? 1 : 0, borderBottomColor: '#2A2A50', opacity: past ? 0.5 : 1 }}
                                >
                                    <Text style={{ width: 22, fontSize: 12 }}>{isLast ? '🚨' : past ? '✓' : '🔔'}</Text>
                                    <View style={{ flex: 1, marginLeft: 8 }}>
                                        <Text style={{ color: isLast ? '#FF4757' : past ? '#5A5A80' : '#9D97FF', fontSize: 12, fontWeight: '700' }}>
                                            Reminder {i + 1}{isLast ? '  🎙️ Boss Alert' : ''}
                                        </Text>
                                        <Text style={{ color: '#5A5A80', fontSize: 11, marginTop: 2 }}>
                                            {format(new Date(t), 'MMM d, hh:mm a')}{past ? '  (sent)' : ''}
                                        </Text>
                                    </View>
                                </View>
                            );
                        })}
                    </View>

                    {/* Test TTS */}
                    <TouchableOpacity
                        onPress={() => speakDeadlineAlert(task, assistantName)}
                        style={{ backgroundColor: '#6C63FF18', borderWidth: 1, borderColor: '#6C63FF44', borderRadius: 14, padding: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}
                    >
                        <Text style={{ fontSize: 22, marginRight: 12 }}>🎙️</Text>
                        <View>
                            <Text style={{ color: '#9D97FF', fontWeight: '700', fontSize: 14 }}>Test Deadline Alert</Text>
                            <Text style={{ color: '#5A5A80', fontSize: 12, marginTop: 2 }}>Hear the "Boss Your task..." speech</Text>
                        </View>
                    </TouchableOpacity>

                    {/* Complete Button */}
                    {!task.completed && (
                        <TouchableOpacity onPress={handleComplete} style={{ borderRadius: 16, overflow: 'hidden', marginBottom: 12 }}>
                            <LinearGradient colors={['#26D65B', '#2ED573']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingVertical: 16, alignItems: 'center' }}>
                                <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800', letterSpacing: 3 }}>✅  MARK AS COMPLETE</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    )}
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}

function InfoRow({ icon, label, value, valueColor = '#fff' }: { icon: string; label: string; value: string; valueColor?: string }) {
    return (
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 14 }}>
            <Text style={{ fontSize: 18, marginRight: 12 }}>{icon}</Text>
            <View style={{ flex: 1 }}>
                <Text style={{ color: '#5A5A80', fontSize: 11, marginBottom: 2 }}>{label}</Text>
                <Text style={{ color: valueColor, fontSize: 13, fontWeight: '700' }}>{value}</Text>
            </View>
        </View>
    );
}
