/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './app/**/*.{js,jsx,ts,tsx}',
        './src/**/*.{js,jsx,ts,tsx}',
    ],
    presets: [require('nativewind/preset')],
    theme: {
        extend: {
            colors: {
                primary: '#0F0F23',
                surface: '#1A1A35',
                card: '#22224A',
                accent: '#6C63FF',
                accentLight: '#9D97FF',
                danger: '#FF4757',
                success: '#2ED573',
                textSecondary: '#A0A0C0',
                textMuted: '#5A5A80',
                border: '#2A2A50',
            },
        },
    },
    plugins: [],
};