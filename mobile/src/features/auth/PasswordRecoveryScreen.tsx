import { Ionicons } from '@react-native-vector-icons/ionicons';
import { type ComponentRef, useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Image, Keyboard, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { DigitKeypad } from '../../components/DigitKeypad';
import { AuthButton, AuthField, AuthLayout, AuthLink, authColors, authStyles } from './AuthLayout';
import { getConfirmationError, PasswordField } from './PasswordField';

const sampleCode = '7428';
const resendDelayMs = 60_000;
const contacts = [
  { id: 'sms', label: 'Qua SMS', field: 'Số điện thoại', icon: 'chatbubble-ellipses' },
  { id: 'email', label: 'Qua email', field: 'Địa chỉ email', icon: 'mail' },
] as const;
type Contact = typeof contacts[number];
type Step = 'contact' | 'destination' | 'code' | 'password';

export function PasswordRecoveryScreen({
  onExit,
  onLogin,
  onHelp,
}: {
  onExit: () => void;
  onLogin: () => void;
  onHelp: () => void;
}) {
  const confirmationInput = useRef<ComponentRef<typeof TextInput>>(null);
  const [step, setStep] = useState<Step>('contact');
  const [contact, setContact] = useState<Contact>(contacts[0]);
  const [destinations, setDestinations] = useState({ sms: '', email: '' });
  const [destinationAttempted, setDestinationAttempted] = useState(false);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [editingCode, setEditingCode] = useState(false);
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [attempted, setAttempted] = useState(false);
  const [complete, setComplete] = useState(false);
  const secondsLeft = Math.max(0, Math.ceil((resendAt - now) / 1_000));
  const fullCode = code.length === sampleCode.length;
  const destination = destinations[contact.id];
  const destinationError = getDestinationError(contact.id, destination);
  const emailChannel = contact.id === 'email';
  const passwordError = password ? undefined : 'Nhập mật khẩu mới.';
  const confirmationError = getConfirmationError(password, confirmation);

  const back = useCallback(() => {
    Keyboard.dismiss();
    if (step === 'contact') {
      onExit();
    } else if (step === 'destination') {
      setStep('contact');
    } else if (step === 'code') {
      setStep('destination');
    } else {
      setPassword('');
      setConfirmation('');
      setAttempted(false);
      setCode('');
      setStep('code');
    }
  }, [onExit, step]);

  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      back();
      return true;
    });
    return () => listener.remove();
  }, [back]);

  useEffect(() => {
    if (step !== 'code') return;
    const initial = Date.now();
    setNow(initial);
    if (initial >= resendAt) return;
    const timer = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= resendAt) clearInterval(timer);
    }, 1_000);
    return () => clearInterval(timer);
  }, [resendAt, step]);

  function requestSample() {
    if (destinationError) return;
    Keyboard.dismiss();
    const current = Date.now();
    setResendAt(current + resendDelayMs);
    setNow(current);
    setCode('');
    setCodeError('');
    setEditingCode(false);
    setStep('code');
  }

  function submitDestination() {
    setDestinationAttempted(true);
    requestSample();
  }

  function verifyCode() {
    if (!fullCode) return;
    if (code !== sampleCode) {
      setCodeError('Mã chưa đúng. Kiểm tra lại mã mẫu.');
      setEditingCode(true);
      return;
    }
    setCode('');
    setStep('password');
  }

  function submitPassword() {
    setAttempted(true);
    if (passwordError || confirmationError) return;
    Keyboard.dismiss();
    setAttempted(false);
    setPassword('');
    setConfirmation('');
    setComplete(true);
  }

  return (
    <AuthLayout onBack={back} key={step}>
      <Text accessibilityRole="header" style={styles.title}>
        {step === 'password' ? 'Tạo mật khẩu mới' : step === 'destination' ? `Nhập ${contact.field.toLowerCase()}` : 'Quên mật khẩu'}
      </Text>
      <Text style={styles.preview}>Bản xem thử</Text>
      {step === 'contact' && (
        <>
          <Image source={require('../../../assets/auth/recovery-contact.jpg')} resizeMode="contain" style={styles.illustration} />
          <Text style={styles.description}>Chọn cách nhận mã xác minh để đặt lại mật khẩu.</Text>
          <View style={styles.contactList}>
            {contacts.map((item) => {
              const selected = item.id === contact.id;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="radio"
                  accessibilityLabel={item.label}
                  accessibilityState={{ checked: selected }}
                  onPress={() => setContact(item)}
                  style={[styles.contact, selected && styles.selectedContact]}
                >
                  <View style={styles.contactIcon}>
                    <Ionicons name={item.icon} size={21} color={authColors.accent} />
                  </View>
                  <View style={styles.contactText}>
                    <Text style={styles.contactLabel}>{item.label}</Text>
                    <Text style={styles.contactValue}>Nhập {item.field.toLowerCase()}</Text>
                  </View>
                  {selected && <Ionicons name="checkmark-circle" size={20} color={authColors.accent} />}
                </Pressable>
              );
            })}
          </View>
          <View style={styles.contactFooter}>
            <AuthButton label="Tiếp tục" onPress={() => {
              setDestinationAttempted(false);
              setStep('destination');
            }} />
            <AuthLink label="Liên hệ người quản lý" onPress={onHelp} />
          </View>
        </>
      )}
      {step === 'destination' && (
        <>
          <View style={styles.destination}>
            <View style={styles.contactIcon}>
              <Ionicons name={contact.icon} size={21} color={authColors.accent} />
            </View>
            <Text style={styles.description}>
              {emailChannel ? 'Nhập địa chỉ email dùng cho tài khoản của bạn.' : 'Nhập số điện thoại dùng cho tài khoản của bạn.'}
            </Text>
            <AuthField
              label={contact.field}
              icon={emailChannel ? 'mail-outline' : 'call-outline'}
              placeholder={emailChannel ? 'ten@example.com' : '+84 hoặc số điện thoại'}
              keyboardType={emailChannel ? 'email-address' : 'phone-pad'}
              autoCapitalize="none"
              autoCorrect={false}
              value={destination}
              error={destinationAttempted ? destinationError : undefined}
              onChangeText={(value) => setDestinations((previous) => ({ ...previous, [contact.id]: value }))}
              returnKeyType="go"
              onSubmitEditing={submitDestination}
            />
          </View>
          <View style={authStyles.footer}>
            <AuthButton label="Tiếp tục" onPress={submitDestination} />
          </View>
        </>
      )}
      {step === 'code' && (
        <>
          <View style={styles.codeContent}>
            <Text style={styles.centerText}>Kênh nhận mã mẫu {maskDestination(contact.id, destination)}</Text>
            <Pressable
              onPress={() => setEditingCode(true)}
              accessibilityRole="button"
              accessibilityLabel={`Chỉnh mã xác minh. Đã nhập ${code.length} trên ${sampleCode.length} chữ số.`}
              style={styles.slots}
            >
              {[...sampleCode].map((_, index) => (
                <View key={index} style={[styles.slot, index === code.length && styles.focusedSlot]}>
                  <Text style={styles.digit}>{code[index] ?? ''}</Text>
                </View>
              ))}
            </Pressable>
            {codeError ? <Text accessibilityLiveRegion="polite" style={styles.error}>{codeError}</Text> : null}
            <Text style={styles.sample}>Mã dùng thử {sampleCode}</Text>
            {secondsLeft > 0
              ? <Text style={styles.centerText}>Có thể lấy mã mẫu mới sau {secondsLeft} giây</Text>
              : <AuthLink label="Lấy lại mã mẫu" onPress={requestSample} />}
          </View>
          <View style={styles.codeActions}>
            <AuthButton label="Xác minh" disabled={!fullCode} onPress={verifyCode} />
            {(!fullCode || editingCode) && (
              <DigitKeypad
                onDigit={(digit) => {
                  setCodeError('');
                  setEditingCode(false);
                  setCode((previous) => (previous + digit).slice(0, sampleCode.length));
                }}
                onDelete={() => {
                  setCodeError('');
                  setCode((previous) => previous.slice(0, -1));
                }}
              />
            )}
          </View>
        </>
      )}
      {step === 'password' && (
        <>
          <Image source={require('../../../assets/auth/recovery-password.jpg')} resizeMode="contain" style={styles.illustration} />
          <Text style={styles.description}>Nhập và xác nhận mật khẩu mới của bạn.</Text>
          <View style={authStyles.fields}>
            <PasswordField
              label="Mật khẩu mới"
              autoComplete="off"
              value={password}
              error={attempted ? passwordError : undefined}
              onChangeText={setPassword}
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => confirmationInput.current?.focus()}
            />
            <PasswordField
              ref={confirmationInput}
              label="Xác nhận mật khẩu mới"
              autoComplete="off"
              value={confirmation}
              error={attempted ? confirmationError : undefined}
              onChangeText={setConfirmation}
              returnKeyType="go"
              onSubmitEditing={submitPassword}
            />
          </View>
          <View style={authStyles.footer}>
            <AuthButton label="Tiếp tục" onPress={submitPassword} />
          </View>
          <Modal visible={complete} transparent animationType="fade" onRequestClose={onLogin}>
            <View style={styles.backdrop}>
              <View style={styles.dialog} accessibilityViewIsModal>
                <View style={styles.successMark}>
                  <Ionicons name="shield-checkmark" color="#FFFFFF" size={42} />
                </View>
                <Text accessibilityRole="header" style={styles.successTitle}>Hoàn tất xem thử</Text>
                <Text style={styles.centerText}>Bạn đã đi hết các bước đặt lại mật khẩu. Đổi mật khẩu thật đang chờ kết nối hệ thống xác thực.</Text>
                <AuthButton label="Về màn đăng nhập" onPress={onLogin} />
              </View>
            </View>
          </Modal>
        </>
      )}
    </AuthLayout>
  );
}

function getDestinationError(channel: Contact['id'], destination: string) {
  const value = destination.trim();
  if (channel === 'email') {
    if (!value) return 'Nhập địa chỉ email.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Nhập địa chỉ email hợp lệ.';
  } else {
    if (!value) return 'Nhập số điện thoại.';
    if (!/^\+?\d{8,15}$/.test(value.replace(/[\s().-]/g, ''))) return 'Nhập số điện thoại hợp lệ.';
  }
  return undefined;
}

function maskDestination(channel: Contact['id'], destination: string) {
  if (channel === 'email') {
    const [name, domain] = destination.trim().split('@');
    return `${name[0]}•••@${domain}`;
  }
  return `••• ••• ${destination.replace(/\D/g, '').slice(-3)}`;
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: authColors.ink, marginTop: 8, marginBottom: 10 },
  preview: { alignSelf: 'flex-start', backgroundColor: authColors.active, color: authColors.accent, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5, fontSize: 12, fontWeight: '700' },
  illustration: { width: '100%', height: 172, maxWidth: 290, alignSelf: 'center', marginVertical: 12 },
  description: { color: authColors.ink, fontSize: 16, lineHeight: 23, marginBottom: 14 },
  contactList: { gap: 12 },
  contact: { minHeight: 76, borderWidth: 1, borderColor: authColors.border, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  selectedContact: { borderColor: authColors.accent, backgroundColor: '#F7FCFA' },
  contactIcon: { alignItems: 'center', justifyContent: 'center', width: 44, height: 44, borderRadius: 22, backgroundColor: authColors.active },
  contactText: { flex: 1, gap: 3 },
  contactLabel: { fontSize: 13, color: authColors.muted },
  contactValue: { fontSize: 15, fontWeight: '700', color: authColors.ink },
  contactFooter: { marginTop: 'auto', paddingTop: 22, gap: 4 },
  destination: { gap: 14, marginTop: 32 },
  centerText: { color: authColors.muted, textAlign: 'center', fontSize: 15, lineHeight: 22 },
  codeContent: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 24, gap: 14, minHeight: 240 },
  slots: { flexDirection: 'row', gap: 9, width: '100%', maxWidth: 340 },
  slot: { flex: 1, height: 55, borderRadius: 12, borderWidth: 1, borderColor: authColors.border, backgroundColor: authColors.field, justifyContent: 'center', alignItems: 'center' },
  focusedSlot: { borderColor: authColors.accent, backgroundColor: authColors.active },
  digit: { color: authColors.ink, fontWeight: '800', fontSize: 24 },
  sample: { color: authColors.accent, fontSize: 15, fontWeight: '700', textAlign: 'center' },
  error: { color: authColors.error, fontSize: 14, textAlign: 'center' },
  codeActions: { gap: 12 },
  backdrop: { flex: 1, backgroundColor: '#15251FC2', alignItems: 'center', justifyContent: 'center', padding: 24 },
  dialog: { width: '100%', maxWidth: 340, borderRadius: 26, backgroundColor: '#FFFFFF', padding: 24, gap: 18 },
  successMark: { width: 78, height: 78, borderRadius: 39, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', backgroundColor: authColors.primary },
  successTitle: { color: authColors.accent, fontSize: 23, fontWeight: '800', textAlign: 'center' },
});
