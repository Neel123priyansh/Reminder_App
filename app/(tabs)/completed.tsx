// app/(tabs)/completed.tsx
import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { format } from 'date-fns';
import { useStore, Task } from '../../src/store/useStore';
import { cancelTaskNotifications } from '../../src/utils/notificationService';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CompletedScreen() {
    const { tasks, deleteTask } = useStore();
    const completedTasks = tasks.filter((t) => t.completed);

    const handleDelete = (task: Task) => {
        Alert.alert('Delete Task?', `Remove "${task.title}" permanently?`, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete', style: 'destructive',
                onPress: async () => {
                    deleteTask(task.id);
                    await cancelTaskNotifications(task.notificationIds);
                },
            },
        ]);
    };

    return (
        <View style={{ flex: 1, backgroundColor: '#0F0F23' }}>
            <StatusBar style="light" />
            <SafeAreaView style={{ flex: 1 }}>
                <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#2A2A50', backgroundColor: '#1A1A35' }}>
                    <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800', letterSpacing: 2 }}>✅ COMPLETED</Text>
                    <Text style={{ color: '#5A5A80', fontSize: 12, marginTop: 2 }}>{completedTasks.length} tasks finished</Text>
                </View>

                {completedTasks.length === 0 ? (
                    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 }}>
                        <Text style={{ fontSize: 56, marginBottom: 16 }}>🏆</Text>
                        <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700', textAlign: 'center', marginBottom: 8 }}>No completed tasks yet</Text>
                        <Text style={{ color: '#5A5A80', textAlign: 'center', fontSize: 14 }}>Complete your tasks and they'll appear here, Boss!</Text>
                        <TouchableOpacity
                            onPress={() => router.push('/(tabs)/home')}
                            style={{ marginTop: 24, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 12, backgroundColor: '#6C63FF33', borderWidth: 1, borderColor: '#6C63FF' }}
                        >
                            <Text style={{ color: '#9D97FF', fontWeight: '700' }}>View Active Tasks</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 80 }}>
                        {completedTasks.map((task) => (
                            <TouchableOpacity
                                key={task.id}
                                onPress={() => router.push(`/task/${task.id}`)}
                                style={{ backgroundColor: '#1A1A35', borderRadius: 14, borderWidth: 1, borderColor: '#2ED57333', padding: 14, marginBottom: 10, flexDirection: 'row', alignItems: 'center' }}
                            >
                                <View style={{ width: 3, borderRadius: 2, backgroundColor: '#2ED573', alignSelf: 'stretch', minHeight: 36, marginRight: 12 }} />
                                <View style={{ flex: 1 }}>
                                    <Text style={{ color: '#5A5A80', fontSize: 14, fontWeight: '700', textDecorationLine: 'line-through' }}>{task.title}</Text>
                                    <Text style={{ color: '#3A3A60', fontSize: 11, marginTop: 2 }}>Completed • Due {format(new Date(task.deadline), 'MMM d, h:mm a')}</Text>
                                </View>
                                <TouchableOpacity onPress={() => handleDelete(task)} style={{ padding: 6 }}>
                                    <Text style={{ fontSize: 16 }}>🗑</Text>
                                </TouchableOpacity>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                )}
            </SafeAreaView>
        </View>
    );
}
