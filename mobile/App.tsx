import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';

import { AccountSetupScreen } from './src/features/account-setup/AccountSetupScreen';
import { AuthScreen } from './src/features/auth/AuthScreen';
import { HomeScreen } from './src/features/home/HomeScreen';
import { type HomeProfile } from './src/features/home/homePreview';
import { OnboardingScreen, SplashScreen } from './src/features/onboarding/OnboardingScreen';
import { StaffApp } from './src/features/staff-delivery/StaffApp';

const deliveryApiUrl = process.env.EXPO_PUBLIC_DELIVERY_API_URL?.trim();
const onboardingKey = 'mducdelivery:onboarding-complete';
const splashDuration = 650;
type Screen = 'splash' | 'onboarding' | 'auth' | 'accountSetup' | 'home';

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      {deliveryApiUrl ? <StaffApp baseUrl={deliveryApiUrl} /> : <PreviewApp />}
    </SafeAreaProvider>
  );
}

function PreviewApp() {
  const [screen, setScreen] = useState<Screen>('splash');
  const [setupEmail, setSetupEmail] = useState('');
  const [homeProfile, setHomeProfile] = useState<HomeProfile>();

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
    <>
      {screen === 'splash' && <SplashScreen />}
      {screen === 'onboarding' && <OnboardingScreen onFinish={finishOnboarding} />}
      {screen === 'auth' && (
        <AuthScreen
          onBackToOnboarding={() => setScreen('onboarding')}
          onPreviewHome={__DEV__ ? () => setScreen('home') : undefined}
          onMockLogin={__DEV__ ? (profile) => {
            setHomeProfile(profile);
            setScreen('home');
          } : undefined}
          onPreviewAccountSetup={__DEV__ ? (email) => {
            setSetupEmail(email);
            setScreen('accountSetup');
          } : undefined}
        />
      )}
      {screen === 'accountSetup' && (
        <AccountSetupScreen
          initialEmail={setupEmail}
          onPreviewHome={__DEV__ ? (profile) => {
            setHomeProfile(profile);
            setSetupEmail('');
            setScreen('home');
          } : undefined}
          onExit={() => {
            setSetupEmail('');
            setScreen('auth');
          }}
        />
      )}
      {screen === 'home' && (
        <HomeScreen profile={homeProfile} onExit={() => {
          setHomeProfile(undefined);
          setScreen('auth');
        }} />
      )}
    </>
  );
}
