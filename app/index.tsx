// app/index.tsx
import { Redirect } from 'expo-router';
import { useStore } from '../src/store/useStore';

export default function Index() {
  const isOnboarded = useStore((s) => s.isOnboarded);
  return <Redirect href={isOnboarded ? '/(tabs)/home' : '/onboarding'} />;
}