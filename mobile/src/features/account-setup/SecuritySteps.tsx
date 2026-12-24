import { Ionicons } from '@react-native-vector-icons/ionicons';
import * as LocalAuthentication from 'expo-local-authentication';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DigitKeypad } from '../../components/DigitKeypad';
import { AuthButton, AuthMessage, authColors } from '../auth/AuthLayout';
import { setupStyles } from './setupStyles';

const pinLength = 4;

export function PinStep({ onContinue }: { onContinue: () => void }) {
  const [pin, setPin] = useState('');
  const [firstPin, setFirstPin] = useState('');
  const [error, setError] = useState('');

  function submit() {
    if (pin.length !== pinLength) return;
    if (!firstPin) {
      setFirstPin(pin);
      setPin('');
      return;
    }
    if (firstPin !== pin) {
      setError('Hai mã PIN chưa khớp. Hãy nhập lại.');
      setPin('');
      return;
    }
    setPin('');
    setFirstPin('');
    onContinue();
  }

  return (
    <>
      <View style={styles.pinIntro}>
        <Text accessibilityRole="header" style={styles.pinTitle}>{firstPin ? 'Xác nhận mã PIN' : 'Tạo PIN gồm 4 chữ số'}</Text>
        <Text style={setupStyles.instructions}>
          {firstPin ? 'Nhập lại mã PIN vừa tạo.' : 'Dùng một mã PIN mẫu để thử bước bảo mật tài khoản.'}
        </Text>
        <View accessible accessibilityLabel={`Đã nhập ${pin.length} trên ${pinLength} chữ số`} style={styles.pinSlots}>
          {Array.from({ length: pinLength }, (_, index) => (
            <View key={index} style={[styles.slot, index === pin.length && styles.focusedSlot]}>
              {index < pin.length && <View style={styles.dot} />}
            </View>
          ))}
        </View>
        {error ? <Text accessibilityLiveRegion="polite" style={styles.pinError}>{error}</Text> : null}
        {firstPin && (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setFirstPin('');
              setPin('');
              setError('');
            }}
            style={styles.startOver}
          >
            <Text style={styles.secondaryText}>Tạo lại mã PIN</Text>
          </Pressable>
        )}
      </View>
      <AuthButton label={firstPin ? 'Xác nhận PIN' : 'Tiếp tục'} disabled={pin.length !== pinLength} onPress={submit} />
      <DigitKeypad
        onDigit={(digit) => {
          setError('');
          setPin((previous) => (previous + digit).slice(0, pinLength));
        }}
        onDelete={() => {
          setError('');
          setPin((previous) => previous.slice(0, -1));
        }}
      />
    </>
  );
}

export function BiometricsStep({ onContinue }: { onContinue: () => void }) {
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState('');
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  async function authenticate() {
    if (checking) return;
    setChecking(true);
    setMessage('');
    try {
      if (!(await LocalAuthentication.hasHardwareAsync()) || !(await LocalAuthentication.isEnrolledAsync())) {
        if (active.current) setMessage('Thiết bị chưa có sinh trắc học khả dụng. Bạn có thể bỏ qua bước này.');
        return;
      }
      if (!active.current) return;
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Thử xác thực sinh trắc học',
        cancelLabel: 'Hủy',
        disableDeviceFallback: true,
      });
      if (!active.current) return;
      if (result.success) {
        onContinue();
      } else {
        setMessage('Chưa xác thực được. Bạn có thể thử lại hoặc bỏ qua.');
      }
    } catch {
      if (active.current) setMessage('Chưa mở được xác thực trên thiết bị. Bạn có thể bỏ qua bước này.');
    } finally {
      if (active.current) setChecking(false);
    }
  }

  return (
    <>
      <View style={styles.biometrics}>
        <Text style={setupStyles.instructions}>Thử xác thực bằng sinh trắc học đã được cài đặt trên điện thoại.</Text>
        <View style={styles.fingerprint}>
          <Ionicons name="finger-print-outline" size={122} color={authColors.accent} />
        </View>
        <Text style={setupStyles.instructions}>Chọn Tiếp tục để mở hộp thoại xác thực của thiết bị.</Text>
        {message ? <AuthMessage>{message}</AuthMessage> : null}
      </View>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: checking }}
          disabled={checking}
          onPress={onContinue}
          style={styles.skip}
        >
          <Text style={styles.secondaryText}>Bỏ qua</Text>
        </Pressable>
        <View style={styles.next}>
          <AuthButton disabled={checking} label={checking ? 'Đang xác thực…' : 'Tiếp tục'} onPress={authenticate} />
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  pinIntro: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', gap: 15, minHeight: 232, paddingVertical: 10 },
  pinTitle: { color: authColors.ink, fontSize: 22, fontWeight: '800', textAlign: 'center' },
  pinSlots: { width: '100%', maxWidth: 330, flexDirection: 'row', gap: 9, marginTop: 10 },
  slot: { flex: 1, height: 53, borderRadius: 13, backgroundColor: authColors.field, borderWidth: 1, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  focusedSlot: { backgroundColor: authColors.active, borderColor: authColors.accent },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: authColors.ink },
  pinError: { ...setupStyles.error, textAlign: 'center' },
  startOver: { minHeight: 44, justifyContent: 'center' },
  secondaryText: { color: authColors.accent, fontSize: 15, fontWeight: '700', textAlign: 'center' },
  biometrics: { flexGrow: 1, justifyContent: 'space-around', paddingVertical: 22, gap: 22 },
  fingerprint: { alignSelf: 'center', width: 194, height: 194, borderRadius: 97, backgroundColor: authColors.active, alignItems: 'center', justifyContent: 'center' },
  actions: { flexDirection: 'row', gap: 12 },
  skip: { flex: 1, minHeight: 54, alignItems: 'center', justifyContent: 'center', borderRadius: 28, backgroundColor: authColors.active },
  next: { flex: 1.4 },
});
