import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthScreen } from './src/features/auth/AuthScreen';
import { OnboardingScreen, SplashScreen } from './src/features/onboarding/OnboardingScreen';

const onboardingKey = 'mducdelivery:onboarding-complete';
const splashDuration = 650;
type Screen = 'splash' | 'onboarding' | 'auth';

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
        timeout = setTimeout(() => setScreen(value === '1' ? 'auth' : 'onboarding'), remaining);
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
    setScreen('auth');
  }

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      {screen === 'splash' && <SplashScreen />}
      {screen === 'onboarding' && <OnboardingScreen onFinish={finishOnboarding} />}
      {screen === 'auth' && <AuthScreen onBackToOnboarding={() => setScreen('onboarding')} />}
    </SafeAreaProvider>
  );
}
