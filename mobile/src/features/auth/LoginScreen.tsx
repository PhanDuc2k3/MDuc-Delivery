import Feather from '@expo/vector-icons/Feather';
import Constants from 'expo-constants';
import { useState } from 'react';
import {
  ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiError } from '../../api/client';
import { useSession } from './session';

const courierIllustration = require('../../../assets/courier-login.png');
const colors = {
  background: '#f3f7f5',
  text: '#10251b',
  secondary: '#415b50',
  border: '#d5e2d8',
  green: '#147936',
  pressed: '#10642d',
  white: '#fff',
};

export function LoginScreen() {
  const { signIn } = useSession();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [remember, setRemember] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit() {
    if (busy) {
      return;
    }
    if (!username.trim() || !password) {
      setError('Vui lòng nhập tên đăng nhập và mật khẩu.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      await signIn(username.trim(), password, remember);
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) {
        setError('Tên đăng nhập hoặc mật khẩu chưa đúng.');
      } else if (failure instanceof ApiError) {
        setError('Đăng nhập chưa thành công. Vui lòng thử lại.');
      } else {
        setError(failure instanceof Error ? failure.message : 'Đăng nhập chưa thành công.');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.page}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView style={styles.keyboardArea} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
          <View style={styles.content}>
            <View style={styles.brandRow}>
              <View style={styles.brandMark}>
                <Feather name="shopping-bag" color={colors.white} size={21} />
              </View>
              <View style={styles.brandCopy}>
                <Text style={styles.brandName}>MDucDelivery</Text>
                <Text style={styles.brandTagline}>Đồng hành trên mọi hành trình</Text>
              </View>
            </View>

            <View style={styles.hero}>
              <Image source={courierIllustration} style={styles.illustration} resizeMode="contain" />
            </View>

            <Text accessibilityRole="header" style={styles.title}>Chào mừng trở lại!</Text>
            <Text style={styles.subtitle}>Đăng nhập để bắt đầu hành trình giao hàng của bạn.</Text>

            <View style={styles.form}>
              <View style={styles.field}>
                <Text style={styles.label}>Tên đăng nhập</Text>
                <View style={styles.inputRow}>
                  <Feather name="user" size={15} color={colors.secondary} />
                  <TextInput accessibilityLabel="Tên đăng nhập" style={styles.input} value={username}
                    onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} autoComplete="username"
                    editable={!busy} placeholder="Nhập tên đăng nhập" placeholderTextColor={colors.secondary} />
                </View>
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>Mật khẩu</Text>
                <View style={styles.inputRow}>
                  <Feather name="lock" size={15} color={colors.secondary} />
                  <TextInput accessibilityLabel="Mật khẩu" style={styles.input} value={password}
                    onChangeText={setPassword} secureTextEntry={!passwordVisible} autoCapitalize="none"
                    autoCorrect={false} autoComplete="current-password" editable={!busy}
                    placeholder="••••••••" placeholderTextColor={colors.secondary}
                    returnKeyType="go" onSubmitEditing={() => void submit()} />
                  <Pressable accessibilityRole="button"
                    accessibilityLabel={passwordVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    onPress={() => setPasswordVisible((visible) => !visible)} style={styles.passwordToggle}>
                    <Feather name={passwordVisible ? 'eye' : 'eye-off'} size={17} color={colors.secondary} />
                  </Pressable>
                </View>
              </View>

              <View style={styles.options}>
                <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: remember, disabled: busy }}
                  disabled={busy} onPress={() => setRemember((checked) => !checked)} style={styles.remember}>
                  <View style={[styles.checkbox, remember && styles.checkboxChecked]}>
                    {remember ? <Feather name="check" size={12} color={colors.white} /> : null}
                  </View>
                  <Text style={styles.optionText}>Ghi nhớ đăng nhập</Text>
                </Pressable>
                <Pressable accessibilityRole="button" style={styles.linkButton}
                  onPress={() => Alert.alert('Quên mật khẩu?', 'Liên hệ quản lý vận chuyển để được cấp lại mật khẩu.')}>
                  <Text style={styles.linkText}>Quên mật khẩu?</Text>
                </Pressable>
              </View>

              {error ? <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text> : null}
              <Pressable accessibilityRole="button" accessibilityState={{ disabled: busy, busy }} disabled={busy}
                onPress={() => void submit()}
                style={({ pressed }) => [styles.button, (busy || pressed) && styles.buttonPressed]}>
                {busy ? <ActivityIndicator color={colors.white} /> : (
                  <>
                    <Text style={styles.buttonText}>Đăng nhập</Text>
                    <Feather name="arrow-right" size={17} color={colors.white} />
                  </>
                )}
              </Pressable>
            </View>

            <View style={styles.footer}>
              <Pressable accessibilityRole="button" style={styles.support}
                onPress={() => Alert.alert('Liên hệ hỗ trợ', 'Liên hệ quản lý vận chuyển nếu bạn cần hỗ trợ sử dụng MDucDelivery.')}>
                <Feather name="headphones" size={14} color={colors.green} />
                <Text style={styles.linkText}>Liên hệ hỗ trợ</Text>
              </Pressable>
              <Text style={styles.version}>MDucDelivery • Version {Constants.expoConfig?.version ?? '0.1.0'}</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  keyboardArea: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 18 },
  content: { flexGrow: 1, width: '100%', maxWidth: 440, alignSelf: 'center', paddingTop: 25 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  brandMark: { width: 38, height: 38, borderRadius: 11, backgroundColor: colors.green,
    alignItems: 'center', justifyContent: 'center' },
  brandCopy: { flex: 1, gap: 2 },
  brandName: { color: colors.text, fontSize: 18, fontWeight: '800' },
  brandTagline: { color: colors.secondary, fontSize: 12, lineHeight: 16 },
  hero: { alignItems: 'center', marginTop: 4, marginBottom: 9 },
  illustration: { width: 238, height: 132 },
  title: { color: colors.text, fontSize: 23, lineHeight: 29, fontWeight: '800' },
  subtitle: { color: colors.secondary, fontSize: 14, lineHeight: 20, marginTop: 2 },
  form: { marginTop: 15, gap: 12 },
  field: { gap: 6 },
  label: { color: colors.text, fontSize: 12, lineHeight: 16, fontWeight: '700' },
  inputRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 9, paddingLeft: 14,
    paddingRight: 5, backgroundColor: colors.white, borderColor: colors.border, borderWidth: 1, borderRadius: 11 },
  input: { flex: 1, minHeight: 46, paddingVertical: 10, paddingHorizontal: 0, color: colors.text, fontSize: 14 },
  passwordToggle: { minHeight: 44, width: 40, alignItems: 'center', justifyContent: 'center' },
  options: { minHeight: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    flexWrap: 'wrap', columnGap: 6 },
  remember: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 36 },
  checkbox: { width: 18, height: 18, borderRadius: 5, borderWidth: 1, borderColor: '#80978b',
    backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  checkboxChecked: { backgroundColor: colors.green, borderColor: colors.green },
  optionText: { color: colors.secondary, fontSize: 12 },
  linkButton: { minHeight: 36, justifyContent: 'center', paddingHorizontal: 3 },
  linkText: { color: colors.green, fontSize: 12, fontWeight: '700' },
  error: { color: '#a02e2b', fontSize: 14 },
  button: { flexDirection: 'row', gap: 9, alignItems: 'center', justifyContent: 'center', minHeight: 48,
    borderRadius: 12, backgroundColor: colors.green },
  buttonPressed: { backgroundColor: colors.pressed },
  buttonText: { color: colors.white, fontSize: 15, fontWeight: '800' },
  footer: { marginTop: 'auto', alignItems: 'center', paddingTop: 34, paddingBottom: 4, gap: 3 },
  support: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 42, gap: 8 },
  version: { color: colors.secondary, fontSize: 11, lineHeight: 17 },
});
