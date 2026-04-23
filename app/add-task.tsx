// app/add-task.tsx
import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    ScrollView, Alert, Platform, Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { format } from 'date-fns';
import { useStore } from '../src/store/useStore';
import {
    generateReminderTimes,
    scheduleTaskNotifications,
    speakMessage,
} from '../src/utils/notificationService';
import DateTimePicker from '@react-native-community/datetimepicker';

const PRIORITY_OPTIONS = [
    { label: 'Low', value: 'low', color: '#2ED573', icon: '🟢' },
    { label: 'Medium', value: 'medium', color: '#FFD700', icon: '🟡' },
    { label: 'High', value: 'high', color: '#FF4757', icon: '🔴' },
] as const;

export default function AddTaskScreen() {
    const { addTask, assistantName } = useStore();

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [deadline, setDeadline] = useState(new Date(Date.now() + 2 * 60 * 60 * 1000));
    const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
    const [showPicker, setShowPicker] = useState(false);
    const [pickerMode, setPickerMode] = useState<'date' | 'time'>('date');
    const [saving, setSaving] = useState(false);

    const reminderTimes = generateReminderTimes(deadline);

    const handleSave = async () => {
        if (!title.trim()) { Alert.alert('Missing Title', 'Please give your task a name, Boss!'); return; }
        if (deadline <= new Date()) { Alert.alert('Invalid Deadline', 'Please set a future deadline, Boss!'); return; }

        setSaving(true);
        try {
            const taskId = `task_${Date.now()}_${Math.random().toString(36).slice(2)}`;
            const reminders = generateReminderTimes(deadline);
            const tempTask = {
                id: taskId,
                title: title.trim(),
                description: description.trim(),
                deadline,
                reminderTimes: reminders,
                completed: false,
                createdAt: new Date(),
                priority,
                notificationIds: [] as string[],
            };

            const notifIds = await scheduleTaskNotifications(tempTask, assistantName);
            tempTask.notificationIds = notifIds;
            addTask(tempTask);
            speakMessage(`Task "${title.trim()}" added successfully Boss! I will remind you ${reminders.length} times before the deadline.`);
            router.back();
        } catch (e) {
            Alert.alert('Error', 'Failed to save task. Please try again.');
            console.error(e);
        } finally {
            setSaving(false);
        }
    };

    const showDatePicker = () => { setPickerMode('date'); setShowPicker(true); };
    const showTimePicker = () => { setPickerMode('time'); setShowPicker(true); };

    return (
        <View style={{ flex: 1, backgroundColor: '#0F0F23' }}>
            <StatusBar style="light" />
            <SafeAreaView style={{ flex: 1 }}>
                {/* Header */}
                <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#2A2A50' }}>
                    <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 16, padding: 4 }}>
                        <Text style={{ color: '#9D97FF', fontSize: 16 }}>✕</Text>
                    </TouchableOpacity>
                    <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800', letterSpacing: 3, flex: 1 }}>NEW TASK</Text>
                </View>

                <ScrollView style={{ flex: 1, paddingHorizontal: 20 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
                    <View style={{ height: 20 }} />

                    {/* Title */}
                    <Label>Task Title *</Label>
                    <TextInput
                        value={title} onChangeText={setTitle}
                        placeholder="What needs to be done, Boss?"
                        placeholderTextColor="#5A5A80"
                        style={{ backgroundColor: '#1A1A35', borderWidth: 1, borderColor: '#2A2A50', borderRadius: 14, color: '#fff', fontSize: 15, paddingHorizontal: 16, paddingVertical: 14, marginBottom: 20 }}
                        maxLength={80}
                    />

                    {/* Description */}
                    <Label>Description (optional)</Label>
                    <TextInput
                        value={description} onChangeText={setDescription}
                        placeholder="Add details about this task..."
                        placeholderTextColor="#5A5A80"
                        style={{ backgroundColor: '#1A1A35', borderWidth: 1, borderColor: '#2A2A50', borderRadius: 14, color: '#fff', fontSize: 15, paddingHorizontal: 16, paddingVertical: 14, minHeight: 80, textAlignVertical: 'top', marginBottom: 20 }}
                        multiline numberOfLines={3} maxLength={300}
                    />

                    {/* Priority */}
                    <Label>Priority</Label>
                    <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
                        {PRIORITY_OPTIONS.map((opt) => (
                            <TouchableOpacity
                                key={opt.value} onPress={() => setPriority(opt.value)}
                                style={{ flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 14, borderWidth: 1, borderColor: priority === opt.value ? opt.color : '#2A2A50', backgroundColor: priority === opt.value ? `${opt.color}22` : '#1A1A35' }}
                            >
                                <Text style={{ fontSize: 20 }}>{opt.icon}</Text>
                                <Text style={{ color: priority === opt.value ? opt.color : '#5A5A80', fontSize: 11, fontWeight: '800', marginTop: 4 }}>{opt.label.toUpperCase()}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Deadline */}
                    <Label>Deadline *</Label>
                    <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
                        <TouchableOpacity onPress={showDatePicker} style={{ flex: 1, backgroundColor: '#1A1A35', borderWidth: 1, borderColor: '#2A2A50', borderRadius: 14, padding: 14, alignItems: 'center' }}>
                            <Text style={{ fontSize: 18 }}>📅</Text>
                            <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700', marginTop: 4 }}>{format(deadline, 'MMM d, yyyy')}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={showTimePicker} style={{ flex: 1, backgroundColor: '#1A1A35', borderWidth: 1, borderColor: '#2A2A50', borderRadius: 14, padding: 14, alignItems: 'center' }}>
                            <Text style={{ fontSize: 18 }}>🕐</Text>
                            <Text style={{ color: '#9D97FF', fontSize: 12, fontWeight: '700', marginTop: 4 }}>{format(deadline, 'hh:mm a')}</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Reminder Preview */}
                    <Label>Reminder Schedule ({reminderTimes.length} reminders)</Label>
                    <View style={{ backgroundColor: '#1A1A35', borderWidth: 1, borderColor: '#2A2A50', borderRadius: 14, padding: 16, marginBottom: 28 }}>
                        {reminderTimes.length === 0 ? (
                            <Text style={{ color: '#FF4757', fontSize: 13 }}>⚠️ Deadline is in the past. Please select a future date.</Text>
                        ) : (
                            reminderTimes.map((t, i) => {
                                const isLast = i === reminderTimes.length - 1;
                                return (
                                    <View key={i} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: i < reminderTimes.length - 1 ? 1 : 0, borderBottomColor: '#2A2A50' }}>
                                        <Text style={{ width: 24, fontSize: 13 }}>{isLast ? '🚨' : `${i + 1}.`}</Text>
                                        <View style={{ flex: 1, marginLeft: 8 }}>
                                            <Text style={{ color: isLast ? '#FF4757' : '#9D97FF', fontSize: 12, fontWeight: '700' }}>
                                                Reminder {i + 1}{isLast ? ' — 🎙️ Boss Alert' : ''}
                                            </Text>
                                            <Text style={{ color: '#5A5A80', fontSize: 11, marginTop: 2 }}>{format(new Date(t), 'MMM d, hh:mm a')}</Text>
                                        </View>
                                    </View>
                                );
                            })
                        )}
                    </View>

                    {/* Save */}
                    <TouchableOpacity onPress={handleSave} disabled={saving || !title.trim() || reminderTimes.length === 0} style={{ borderRadius: 16, overflow: 'hidden', opacity: (saving || !title.trim() || reminderTimes.length === 0) ? 0.5 : 1 }}>
                        <LinearGradient colors={['#8B7FF0', '#6C63FF', '#5552CC']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingVertical: 16, alignItems: 'center' }}>
                            <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800', letterSpacing: 3 }}>{saving ? 'SCHEDULING...' : '⚡  ADD TASK'}</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </ScrollView>

                {/* Native Date/Time Picker */}
                {showPicker && (
                    <DateTimePicker
                        value={deadline}
                        mode={pickerMode}
                        minimumDate={new Date(Date.now() + 60000)}
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        themeVariant="dark"
                        onChange={(event, selectedDate) => {
                            if (Platform.OS === 'android') setShowPicker(false);
                            if (selectedDate) setDeadline(selectedDate);
                        }}
                    />
                )}
                {Platform.OS === 'ios' && showPicker && (
                    <TouchableOpacity onPress={() => setShowPicker(false)} style={{ backgroundColor: '#6C63FF', paddingVertical: 12, alignItems: 'center' }}>
                        <Text style={{ color: '#fff', fontWeight: '700' }}>Done</Text>
                    </TouchableOpacity>
                )}
            </SafeAreaView>
        </View>
    );
}

function Label({ children }: { children: React.ReactNode }) {
    return (
        <Text style={{ color: '#A0A0C0', fontSize: 11, fontWeight: '700', marginBottom: 8, letterSpacing: 2, textTransform: 'uppercase' }}>
            {children}
        </Text>
    );
}