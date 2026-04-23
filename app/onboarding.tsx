// app/onboarding.tsx
import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useStore } from '../src/store/useStore';
import {
    speakMessage,
    requestNotificationPermission,
} from '../src/utils/notificationService';

const SUGGESTIONS = ['ARIA', 'NOVA', 'ECHO', 'SAGE', 'ZEUS', 'LUNA', 'ORION'];

export default function OnboardingScreen() {
    const [name, setName] = useState('');
    const [step, setStep] = useState<'intro' | 'naming' | 'greeting'>('intro');
    const setAssistantName = useStore((s) => s.setAssistantName);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(40)).current;
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const glowAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
            Animated.timing(slideAnim, { toValue: 0, duration: 900, useNativeDriver: true }),
        ]).start();

        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, { toValue: 1.08, duration: 1800, useNativeDriver: true }),
                Animated.timing(pulseAnim, { toValue: 1, duration: 1800, useNativeDriver: true }),
            ])
        ).start();

        Animated.loop(
            Animated.sequence([
                Animated.timing(glowAnim, { toValue: 1, duration: 2000, useNativeDriver: false }),
                Animated.timing(glowAnim, { toValue: 0, duration: 2000, useNativeDriver: false }),
            ])
        ).start();

        const timer = setTimeout(() => setStep('naming'), 1800);
        return () => clearTimeout(timer);
    }, []);

    const handleConfirm = async () => {
        if (!name.trim()) return;
        setStep('greeting');
        await requestNotificationPermission();

        const greeting = `Hello Boss! I am ${name.trim()}, your personal task assistant. I am ready to help you manage your tasks and remind you about your deadlines. Let's get started!`;
        speakMessage(greeting);

        setTimeout(() => {
            setAssistantName(name.trim());
            router.replace('/(tabs)/home');
        }, 3500);
    };

    const glowOpacity = glowAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.3, 0.7],
    });

    return (
        <View style={{ flex: 1, backgroundColor: '#0F0F23' }}>
            <StatusBar style="light" />

            {/* Background decorative circles */}
            <View style={{ position: 'absolute', top: -80, right: -80, width: 300, height: 300, borderRadius: 150, backgroundColor: '#6C63FF22' }} />
            <View style={{ position: 'absolute', bottom: -100, left: -60, width: 250, height: 250, borderRadius: 125, backgroundColor: '#6C63FF15' }} />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 }}
            >
                <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }], alignItems: 'center', width: '100%' }}>
                    {/* AI Orb */}
                    <View style={{ marginBottom: 40, alignItems: 'center', justifyContent: 'center' }}>
                        <Animated.View style={{ opacity: glowOpacity, width: 160, height: 160, borderRadius: 80, backgroundColor: '#6C63FF', position: 'absolute', shadowColor: '#6C63FF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.9, shadowRadius: 40, elevation: 20 }} />
                        <Animated.View style={{ transform: [{ scale: pulseAnim }], width: 120, height: 120, borderRadius: 60, backgroundColor: '#6C63FF', alignItems: 'center', justifyContent: 'center', shadowColor: '#6C63FF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 1, shadowRadius: 20, elevation: 10 }}>
                            <Text style={{ fontSize: 54 }}>🤖</Text>
                        </Animated.View>
                    </View>

                    <Text style={{ color: '#fff', fontSize: 36, fontWeight: '900', letterSpacing: 3, textAlign: 'center', marginBottom: 4 }}>YOUR AI</Text>
                    <Text style={{ color: '#9D97FF', fontSize: 44, fontWeight: '900', letterSpacing: 4, textAlign: 'center', marginBottom: 20 }}>ASSISTANT</Text>
                    <Text style={{ color: '#A0A0C0', fontSize: 15, textAlign: 'center', marginBottom: 36, lineHeight: 22 }}>
                        Give your personal assistant a name.{'\n'}They'll remind you about every task.
                    </Text>

                    {/* Name Input */}
                    {step !== 'intro' && (
                        <View style={{ width: '100%', marginBottom: 20 }}>
                            <Text style={{ color: '#A0A0C0', fontSize: 11, marginBottom: 8, letterSpacing: 2, textTransform: 'uppercase', fontWeight: '700' }}>
                                Assistant Name
                            </Text>
                            <View style={{ backgroundColor: '#1A1A35', borderRadius: 16, borderWidth: 1, borderColor: '#2A2A50' }}>
                                <TextInput
                                    value={name}
                                    onChangeText={(t) => setName(t.toUpperCase())}
                                    placeholder="e.g. ARIA, NOVA, ECHO..."
                                    placeholderTextColor="#5A5A80"
                                    style={{ color: '#fff', fontSize: 20, paddingHorizontal: 20, paddingVertical: 16, letterSpacing: 3, fontWeight: '700' }}
                                    autoCapitalize="characters"
                                    maxLength={12}
                                    autoFocus
                                />
                            </View>

                            {/* Suggestions */}
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                                {SUGGESTIONS.map((s) => (
                                    <TouchableOpacity
                                        key={s}
                                        onPress={() => setName(s)}
                                        style={{ paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, borderWidth: 1, borderColor: name === s ? '#6C63FF' : '#2A2A50', backgroundColor: name === s ? '#6C63FF33' : 'transparent' }}
                                    >
                                        <Text style={{ color: name === s ? '#9D97FF' : '#5A5A80', fontSize: 11, letterSpacing: 2, fontWeight: '700' }}>{s}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    )}

                    {/* CTA Button */}
                    {step === 'naming' && (
                        <TouchableOpacity
                            onPress={handleConfirm}
                            disabled={!name.trim()}
                            style={{ width: '100%', borderRadius: 16, overflow: 'hidden', opacity: name.trim() ? 1 : 0.4 }}
                        >
                            <LinearGradient
                                colors={['#8B7FF0', '#6C63FF', '#5552CC']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={{ paddingVertical: 16, alignItems: 'center' }}
                            >
                                <Text style={{ color: '#fff', fontSize: 17, fontWeight: '800', letterSpacing: 4 }}>⚡  ACTIVATE</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    )}

                    {step === 'greeting' && (
                        <View style={{ alignItems: 'center', marginTop: 16 }}>
                            <Text style={{ color: '#9D97FF', fontSize: 20, fontWeight: '800', letterSpacing: 3 }}>Initializing {name}...</Text>
                            <Text style={{ color: '#5A5A80', fontSize: 13, marginTop: 8 }}>🎙️ Listen up, Boss!</Text>
                        </View>
                    )}
                </Animated.View>
            </KeyboardAvoidingView>
        </View>
    );
}