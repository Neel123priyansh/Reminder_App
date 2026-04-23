// src/components/TaskCard.tsx
import React, { useRef } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Animated,
} from 'react-native';
import { format, formatDistanceToNow, isPast, isToday } from 'date-fns';
import { Task } from '../store/useStore';

interface Props {
    task: Task;
    onComplete: () => void;
    onDelete: () => void;
    onPress: () => void;
}

const PRIORITY_CONFIG = {
    low: { color: '#2ED573', label: 'LOW' },
    medium: { color: '#FFD700', label: 'MED' },
    high: { color: '#FF4757', label: 'HIGH' },
};

export default function TaskCard({ task, onComplete, onDelete, onPress }: Props) {
    const scaleAnim = useRef(new Animated.Value(1)).current;

    // Always coerce to Date — storage returns ISO strings
    const deadline = new Date(task.deadline);
    const priority = PRIORITY_CONFIG[task.priority] ?? PRIORITY_CONFIG.medium;
    const isOverdue = isPast(deadline) && !task.completed;
    const isDueToday = isToday(deadline) && !task.completed;

    const borderColor = isOverdue ? '#FF4757' : isDueToday ? '#6C63FF' : '#2A2A50';

    const timeText = task.completed
        ? 'Completed'
        : isOverdue
            ? `Overdue by ${formatDistanceToNow(deadline)}`
            : `Due ${formatDistanceToNow(deadline, { addSuffix: true })}`;

    const timeColor = task.completed
        ? '#2ED573'
        : isOverdue
            ? '#FF4757'
            : isDueToday
                ? '#9D97FF'
                : '#A0A0C0';

    const pressIn = () => Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true }).start();
    const pressOut = () => Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();

    return (
        <Animated.View style={{ transform: [{ scale: scaleAnim }], marginBottom: 10 }}>
            <TouchableOpacity
                onPress={onPress}
                onPressIn={pressIn}
                onPressOut={pressOut}
                activeOpacity={1}
            >
                <View style={{
                    backgroundColor: '#1A1A35',
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor,
                    padding: 16,
                    flexDirection: 'row',
                    alignItems: 'flex-start',
                }}>
                    {/* Priority bar */}
                    <View style={{
                        width: 3,
                        borderRadius: 2,
                        backgroundColor: priority.color,
                        marginRight: 12,
                        alignSelf: 'stretch',
                        minHeight: 40,
                    }} />

                    {/* Content */}
                    <View style={{ flex: 1 }}>
                        {/* Title + badge row */}
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                            <Text
                                style={{
                                    color: task.completed ? '#5A5A80' : '#FFFFFF',
                                    fontSize: 15,
                                    fontWeight: '700',
                                    flex: 1,
                                    textDecorationLine: task.completed ? 'line-through' : 'none',
                                }}
                                numberOfLines={2}
                            >
                                {task.title}
                            </Text>
                            <View style={{
                                backgroundColor: `${priority.color}22`,
                                paddingHorizontal: 6,
                                paddingVertical: 2,
                                borderRadius: 6,
                                marginLeft: 8,
                            }}>
                                <Text style={{ color: priority.color, fontSize: 10, fontWeight: '800' }}>
                                    {priority.label}
                                </Text>
                            </View>
                        </View>

                        {/* Description */}
                        {!!task.description && (
                            <Text style={{ color: '#5A5A80', fontSize: 12, marginBottom: 6 }} numberOfLines={1}>
                                {task.description}
                            </Text>
                        )}

                        {/* Time row */}
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Text style={{ fontSize: 12 }}>⏰ </Text>
                                <Text style={{ color: timeColor, fontSize: 11, fontWeight: '600' }}>
                                    {timeText}
                                </Text>
                            </View>
                            <Text style={{ color: '#3A3A60', fontSize: 11 }}>
                                {format(deadline, 'MMM d, h:mm a')}
                            </Text>
                        </View>

                        {/* Reminder count */}
                        <Text style={{ color: '#5A5A80', fontSize: 10, marginTop: 4 }}>
                            🔔 {task.reminderTimes?.length ?? 0} reminders
                        </Text>
                    </View>

                    {/* Action buttons */}
                    <View style={{ marginLeft: 10, alignItems: 'center', gap: 8 }}>
                        {!task.completed && (
                            <TouchableOpacity
                                onPress={onComplete}
                                hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
                                style={{
                                    width: 34, height: 34, borderRadius: 17,
                                    backgroundColor: '#2ED57322',
                                    borderWidth: 1.5, borderColor: '#2ED573',
                                    alignItems: 'center', justifyContent: 'center',
                                }}
                            >
                                <Text style={{ color: '#2ED573', fontSize: 16, fontWeight: '700' }}>✓</Text>
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity
                            onPress={onDelete}
                            hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
                            style={{
                                width: 34, height: 34, borderRadius: 17,
                                backgroundColor: '#FF475722',
                                borderWidth: 1.5, borderColor: '#FF4757',
                                alignItems: 'center', justifyContent: 'center',
                            }}
                        >
                            <Text style={{ fontSize: 15 }}>🗑</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
}