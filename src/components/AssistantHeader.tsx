// src/components/AssistantHeader.tsx
import React, { useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { format } from 'date-fns';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../store/useStore';
import { speakMessage } from '../utils/notificationService';

interface Props {
    onAddTask: () => void;
    taskCount: number;
}

const GREETINGS = [
    'Ready for action',
    'At your service',
    'Monitoring your tasks',
    'Standing by, Boss',
    'All systems active',
];

export default function AssistantHeader({ onAddTask, taskCount }: Props) {
    const { assistantName } = useStore();
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const greeting = GREETINGS[Math.floor(Date.now() / 1000 / 60 / 60) % GREETINGS.length];

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, { toValue: 1.12, duration: 1500, useNativeDriver: true }),
                Animated.timing(pulseAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
            ])
        ).start();
    }, []);

    const handleGreet = () => {
        const hour = new Date().getHours();
        const timeGreet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
        speakMessage(
            `${timeGreet} Boss! I am ${assistantName}. You have ${taskCount} active ${taskCount === 1 ? 'task' : 'tasks'
            } right now. Let me know if you need anything!`
        );
    };

    return (
        <LinearGradient colors={['#1A1A35', '#0F0F23']} style={{ paddingBottom: 16 }}>
            <SafeAreaView edges={['top']}>
                <View style={{ paddingHorizontal: 20, paddingTop: 8 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <TouchableOpacity onPress={handleGreet} style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                            <View style={{ marginRight: 12, alignItems: 'center', justifyContent: 'center' }}>
                                <Animated.View style={{
                                    transform: [{ scale: pulseAnim }],
                                    width: 48, height: 48, borderRadius: 24,
                                    backgroundColor: '#6C63FF',
                                    alignItems: 'center', justifyContent: 'center',
                                    shadowColor: '#6C63FF', shadowOffset: { width: 0, height: 0 },
                                    shadowOpacity: 0.8, shadowRadius: 8, elevation: 6,
                                }}>
                                    <Text style={{ fontSize: 22 }}>🤖</Text>
                                </Animated.View>
                                <View style={{ position: 'absolute', bottom: 0, right: 0, width: 13, height: 13, borderRadius: 7, backgroundColor: '#2ED573', borderWidth: 2, borderColor: '#0F0F23' }} />
                            </View>

                            <View style={{ flex: 1 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800', letterSpacing: 1 }}>{assistantName}</Text>
                                    <View style={{ marginLeft: 8, backgroundColor: '#2ED57333', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 }}>
                                        <Text style={{ color: '#2ED573', fontSize: 9, fontWeight: '800' }}>ONLINE</Text>
                                    </View>
                                </View>
                                <Text style={{ color: '#5A5A80', fontSize: 11, marginTop: 1 }}>{greeting} · Tap to hear status</Text>
                            </View>
                        </TouchableOpacity>

                        <View style={{ alignItems: 'flex-end' }}>
                            <Text style={{ color: '#A0A0C0', fontSize: 11 }}>{format(new Date(), 'MMM d, yyyy')}</Text>
                            <Text style={{ color: '#9D97FF', fontSize: 13, fontWeight: '700' }}>{format(new Date(), 'hh:mm a')}</Text>
                        </View>
                    </View>

                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 }}>
                        <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800' }}>Your Tasks</Text>
                        <View style={{ backgroundColor: '#6C63FF33', borderWidth: 1, borderColor: '#6C63FF', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 }}>
                            <Text style={{ color: '#9D97FF', fontSize: 11, fontWeight: '800' }}>{taskCount} ACTIVE</Text>
                        </View>
                    </View>
                </View>
            </SafeAreaView>
        </LinearGradient>
    );
}
