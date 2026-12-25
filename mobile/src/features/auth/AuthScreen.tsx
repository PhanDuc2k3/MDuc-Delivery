import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Image, Keyboard, StyleSheet, Text, View } from 'react-native';

import { type HomeProfile } from '../home/homePreview';
import { AccountHelpScreen } from './AccountHelpScreen';
import { AuthButton, AuthLayout, AuthLink, authColors } from './AuthLayout';
import { CredentialsScreen } from './LoginScreen';
import { PasswordRecoveryScreen } from './PasswordRecoveryScreen';
import { AuthDivider, SocialOptions } from './SocialOptions';

const rememberedAccountKey = 'mducdelivery:remembered-account';
type Route = 'entry' | 'login' | 'signup' | 'recovery' | 'recoveryHelp' | 'accountHelp';

export function AuthScreen({
  onBackToOnboarding,
  onPreviewAccountSetup,
  onPreviewHome,
  onMockLogin,
}: {
  onBackToOnboarding: () => void;
  onPreviewAccountSetup?: (email: string) => void;
  onPreviewHome?: () => void;
  onMockLogin?: (profile: HomeProfile) => void;
}) {
  const [history, setHistory] = useState<Route[]>(['entry']);
  const [account, setAccount] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [rememberAccount, setRememberAccount] = useState(false);
  const accountEdited = useRef(false);
  const preferenceEdited = useRef(false);
  const route = history[history.length - 1];
  const signup = route === 'signup';
  const recoveryPreview = __DEV__ && route === 'recovery';
  const previewFromProvider = onPreviewAccountSetup ? () => onPreviewAccountSetup('') : undefined;
  const goBack = useCallback(() => {
    Keyboard.dismiss();
    setHistory((previous) => previous.length > 1 ? previous.slice(0, -1) : previous);
  }, []);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(rememberedAccountKey).then((saved) => {
      if (!active || !saved) return;
      if (!accountEdited.current) setAccount(saved);
      if (!preferenceEdited.current) setRememberAccount(true);
    }).catch(() => {
      // The account field remains editable when local storage is unavailable.
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (route === 'entry' || recoveryPreview) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      goBack();
      return true;
    });
    return () => back.remove();
  }, [goBack, recoveryPreview, route]);

  function open(next: Route) {
    Keyboard.dismiss();
    if (next === 'login') {
      setHistory(['entry', 'login']);
    } else {
      setHistory((previous) => previous[previous.length - 1] === next ? previous : [...previous, next]);
    }
  }

  function changeRememberAccount(value: boolean) {
    preferenceEdited.current = true;
    setRememberAccount(value);
    if (!value) void AsyncStorage.removeItem(rememberedAccountKey).catch(() => {});
  }

  function rememberAccountName(value: string) {
    if (rememberAccount) void AsyncStorage.setItem(rememberedAccountKey, value).catch(() => {});
  }

  function submitCredentials(password: string) {
    if (signup) {
      const email = signupEmail.trim();
      rememberAccountName(email);
      if (rememberAccount) setAccount(email);
      return 'Đăng ký đang chờ kết nối. Bạn có thể yêu cầu người quản lý cấp tài khoản nội bộ.';
    }
    if (__DEV__ && onMockLogin) {
      const { authenticateMockAccount } = require('./mockAccounts') as typeof import('./mockAccounts');
      const profile = authenticateMockAccount(account, password);
      if (!profile) return 'Tên tài khoản hoặc mật khẩu không đúng.';
      rememberAccountName(profile.email);
      onMockLogin(profile);
      return;
    }
    rememberAccountName(account.trim());
    return 'Đăng nhập đang chờ kết nối với hệ thống xác thực.';
  }

  if (recoveryPreview) {
    return (
      <PasswordRecoveryScreen
        onExit={goBack}
        onLogin={() => open('login')}
        onHelp={() => open('recoveryHelp')}
      />
    );
  }

  return (
    <AuthLayout key={route} onBack={route === 'entry' ? onBackToOnboarding : goBack}>
      {route === 'entry' && (
        <View style={styles.entry}>
          <View style={styles.intro}>
            <Image
              source={require('../../../assets/auth/staff-welcome.jpg')}
              resizeMode="contain"
              style={styles.illustration}
            />
            <Text accessibilityRole="header" style={styles.title}>Chào mừng bạn!</Text>
          </View>
          <View style={styles.actions}>
            <SocialOptions onPreviewAccountSetup={previewFromProvider} />
            <AuthDivider label="hoặc" />
            <AuthButton label="Đăng nhập bằng mật khẩu" onPress={() => open('login')} />
          </View>
          <View style={styles.entryFooter}>
            <AuthLink prompt="Chưa có tài khoản?" label="Đăng ký" onPress={() => open('signup')} />
            {onPreviewHome && <AuthLink label="Xem thử trang chủ" onPress={onPreviewHome} />}
          </View>
        </View>
      )}
      {(route === 'login' || signup) && (
        <CredentialsScreen
          mode={signup ? 'signup' : 'login'}
          account={signup ? signupEmail : account}
          rememberAccount={rememberAccount}
          onAccountChange={signup ? setSignupEmail : (value) => {
            accountEdited.current = true;
            setAccount(value);
          }}
          onRememberChange={changeRememberAccount}
          onSubmitCredentials={submitCredentials}
          onAlternate={() => open(signup ? 'login' : 'signup')}
          onAccountHelp={signup ? () => open('accountHelp') : undefined}
          onPreviewAccountSetup={signup && onPreviewAccountSetup
            ? () => onPreviewAccountSetup(signupEmail.trim())
            : undefined}
          onPreviewProviderSetup={previewFromProvider}
          onRecovery={signup ? undefined : () => open('recovery')}
        />
      )}
      {(route === 'accountHelp' || route === 'recovery' || route === 'recoveryHelp') && (
        <AccountHelpScreen
          mode={route === 'accountHelp' ? 'signup' : 'recovery'}
          initialAccount={route === 'accountHelp' ? signupEmail.trim() : account}
          onLogin={() => open('login')}
        />
      )}
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  entry: { flexGrow: 1 },
  intro: { alignItems: 'center', paddingTop: 8, paddingBottom: 22, gap: 14 },
  illustration: { width: '100%', maxWidth: 240, height: 205 },
  title: { color: authColors.ink, fontSize: 36, fontWeight: '800', textAlign: 'center', letterSpacing: -0.8 },
  actions: { gap: 22 },
  entryFooter: { marginTop: 'auto', paddingTop: 16, gap: 6 },
});
