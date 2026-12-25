import { Ionicons } from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthButton, authColors } from '../auth/AuthLayout';
import { type HomeProfile } from '../home/homePreview';
import { AddressStep, type MapPoint } from './AddressStep';
import { ProfileStep, type ProfileDraft } from './ProfileStep';
import { BiometricsStep, PinStep } from './SecuritySteps';
import { setupStyles } from './setupStyles';

const steps = ['Hồ sơ của bạn', 'Ghim địa chỉ', 'Tạo mã PIN', 'Thiết lập sinh trắc học'];

export function AccountSetupScreen({ initialEmail, onExit, onPreviewHome }: {
  initialEmail: string;
  onExit: () => void;
  onPreviewHome?: (profile: HomeProfile) => void;
}) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<ProfileDraft>({
    fullName: '',
    nickname: '',
    birthDate: '',
    email: initialEmail,
    phone: '',
    gender: '',
    avatar: '',
  });
  const [address, setAddress] = useState('');
  const [pinPoint, setPinPoint] = useState<MapPoint>({ x: 0.5, y: 0.56 });
  const complete = step === steps.length;

  const back = useCallback(() => {
    Keyboard.dismiss();
    if (step === 0 || complete) {
      onExit();
    } else {
      setStep(step - 1);
    }
  }, [complete, onExit, step]);

  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      back();
      return true;
    });
    return () => listener.remove();
  }, [back]);

  function goNext() {
    Keyboard.dismiss();
    setStep(step + 1);
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
            onPress={back}
            style={styles.back}
          >
            <Ionicons name="arrow-back" size={23} color={authColors.ink} />
          </Pressable>
          <Text accessibilityRole="header" style={styles.title}>
            {complete ? 'Thiết lập tài khoản' : steps[step]}
          </Text>
          {!complete && (
            <Text accessibilityLabel={`Bước ${step + 1} trên ${steps.length}`} style={styles.count}>
              {step + 1}/{steps.length}
            </Text>
          )}
        </View>
        {!complete && (
          <View style={styles.progress} importantForAccessibility="no">
            {steps.map((name, index) => (
              <View key={name} style={[styles.segment, index <= step && styles.activeSegment]} />
            ))}
          </View>
        )}
        <ScrollView
          key={step}
          style={styles.screen}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets={false}
        >
          <Text style={styles.preview}>Bản xem thử</Text>
          {step === 0 && (
            <ProfileStep
              profile={profile}
              onChange={(patch) => setProfile((previous) => ({ ...previous, ...patch }))}
              onContinue={goNext}
            />
          )}
          {step === 1 && (
            <AddressStep
              address={address}
              point={pinPoint}
              avatar={profile.avatar}
              onAddressChange={setAddress}
              onPointChange={setPinPoint}
              onContinue={goNext}
            />
          )}
          {step === 2 && <PinStep onContinue={goNext} />}
          {step === 3 && <BiometricsStep onContinue={goNext} />}
          {complete && (
            <>
              <View style={styles.complete}>
                <View style={styles.completeMark}>
                  <Ionicons name="checkmark" size={46} color={authColors.accent} />
                </View>
                <Text accessibilityRole="header" style={styles.completeTitle}>Đã xem hết các bước</Text>
                <Text style={styles.completeText}>Hồ sơ, ghim địa chỉ và mã PIN thử chỉ dùng trong phiên xem trước.</Text>
              </View>
              <AuthButton
                label={onPreviewHome ? 'Xem thử trang chủ' : 'Về màn chào'}
                onPress={() => onPreviewHome
                  ? onPreviewHome({
                    ...profile,
                    fullName: profile.fullName.trim(),
                    nickname: profile.nickname.trim(),
                    email: profile.email.trim(),
                    name: profile.nickname.trim() || profile.fullName.trim(),
                    address: address.trim(),
                  })
                  : onExit()}
              />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 8, gap: 10 },
  back: { width: 44, height: 44, marginLeft: -8, justifyContent: 'center', alignItems: 'center' },
  title: { flex: 1, fontSize: 20, color: authColors.ink, fontWeight: '800' },
  count: { color: authColors.accent, fontSize: 14, fontWeight: '700' },
  progress: { flexDirection: 'row', gap: 5, paddingHorizontal: 24 },
  segment: { flex: 1, height: 4, borderRadius: 4, backgroundColor: authColors.border },
  activeSegment: { backgroundColor: authColors.accent },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 14, paddingBottom: 20, gap: 16 },
  preview: { alignSelf: 'flex-start', backgroundColor: authColors.active, color: authColors.accent, fontSize: 12, fontWeight: '700', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  complete: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, paddingVertical: 24 },
  completeMark: { width: 90, height: 90, borderRadius: 45, backgroundColor: authColors.active, alignItems: 'center', justifyContent: 'center' },
  completeTitle: { fontSize: 26, color: authColors.ink, fontWeight: '800', textAlign: 'center' },
  completeText: { ...setupStyles.instructions, maxWidth: 320 },
});
