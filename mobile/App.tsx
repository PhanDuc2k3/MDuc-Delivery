import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';

import { LoginScreen } from './src/features/auth/LoginScreen';
import { OnboardingScreen, SplashScreen } from './src/features/onboarding/OnboardingScreen';

const onboardingKey = 'mducdelivery:onboarding-complete';
const splashDuration = 650;
type Screen = 'splash' | 'onboarding' | 'login';

export default function App() {
  const [screen, setScreen] = useState<Screen>('splash');

  useEffect(() => {
    let active = true;
    let timeout: ReturnType<typeof setTimeout>;
    const started = Date.now();

    AsyncStorage.getItem(onboardingKey)
      .catch(() => null)
      .then((value) => {
        if (!active) return;

        const remaining = Math.max(0, splashDuration - (Date.now() - started));
        timeout = setTimeout(() => setScreen(value === '1' ? 'login' : 'onboarding'), remaining);
      });

    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, []);

  async function finishOnboarding() {
    await AsyncStorage.setItem(onboardingKey, '1').catch(() => {
      // Allow access to login if local storage is unavailable.
    });
    setScreen('login');
  }

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      {screen === 'splash' && <SplashScreen />}
      {screen === 'onboarding' && <OnboardingScreen onFinish={finishOnboarding} />}
      {screen === 'login' && <LoginScreen />}
    </SafeAreaProvider>
  );
}
