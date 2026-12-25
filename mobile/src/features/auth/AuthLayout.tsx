import { Ionicons } from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import { type ComponentProps, type ReactNode, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const authColors = {
  ink: '#142621',
  muted: '#536763',
  accent: '#007D6D',
  primary: '#008574',
  field: '#F3F6F5',
  border: '#DBE5E2',
  active: '#EAF8F4',
  error: '#A52B38',
};

type IconName = ComponentProps<typeof Ionicons>['name'];

export function AuthLayout({ children, onBack }: { children: ReactNode; onBack?: () => void }) {
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.screen}>
        <ScrollView
          style={styles.screen}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            {onBack && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Quay lại"
                onPress={onBack}
                style={({ pressed }) => [styles.backButton, pressed && styles.iconPressed]}
              >
                <Ionicons name="arrow-back" size={24} color={authColors.ink} />
              </Pressable>
            )}
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function AuthHeading({ title, description }: { title: string; description?: string }) {
  return (
    <View style={styles.heading}>
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      {description && <Text style={styles.description}>{description}</Text>}
    </View>
  );
}

export function AuthField({
  label,
  icon,
  showLabel = true,
  error,
  leading,
  trailing,
  onBlur,
  onFocus,
  ...input
}: ComponentProps<typeof TextInput> & {
  label: string;
  icon: IconName;
  showLabel?: boolean;
  error?: string;
  leading?: ReactNode;
  trailing?: (focused: boolean) => ReactNode;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.fieldGroup}>
      {showLabel && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.field, focused && styles.fieldFocused, error && styles.fieldInvalid]}>
        {leading ?? <Ionicons name={icon} size={20} color={focused ? authColors.accent : input.value ? authColors.ink : authColors.muted} />}
        <TextInput
          {...input}
          accessibilityLabel={label}
          placeholderTextColor="#637773"
          selectionColor={authColors.accent}
          style={styles.input}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
        />
        {trailing?.(focused)}
      </View>
      {error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
    </View>
  );
}

export function AuthButton({
  label,
  icon,
  onPress,
  disabled,
}: {
  label: string;
  icon?: IconName;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.buttonPressed, disabled && styles.disabled]}
    >
      {icon && <Ionicons name={icon} size={20} color="#FFFFFF" />}
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

export function AuthLink({
  label,
  prompt,
  onPress,
}: {
  label: string;
  prompt?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.link, pressed && styles.iconPressed]}
    >
      <Text style={styles.linkText}>
        {prompt && <Text style={styles.linkPrompt}>{prompt} </Text>}
        {label}
      </Text>
    </Pressable>
  );
}

export function AuthMessage({ children }: { children: string }) {
  return (
    <View style={styles.message}>
      <Ionicons name="information-circle-outline" size={22} color={authColors.accent} />
      <Text accessibilityLiveRegion="polite" style={styles.messageText}>{children}</Text>
    </View>
  );
}

export const authStyles = StyleSheet.create({
  fields: { gap: 16 },
  footer: { marginTop: 'auto', paddingTop: 24 },
  iconControl: {
    minWidth: 48,
    minHeight: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  scrollContent: { flexGrow: 1, alignItems: 'center' },
  content: { flexGrow: 1, alignSelf: 'stretch', width: '100%', maxWidth: 520, marginHorizontal: 'auto', paddingHorizontal: 24, paddingBottom: 16 },
  backButton: { ...authStyles.iconControl, alignSelf: 'flex-start', marginLeft: -10, marginTop: 14 },
  iconPressed: { backgroundColor: authColors.active },
  heading: { marginTop: 42, marginBottom: 40, gap: 10 },
  title: { fontSize: 40, fontWeight: '800', color: authColors.ink, letterSpacing: -1 },
  description: { fontSize: 15, lineHeight: 22, color: authColors.muted },
  fieldGroup: { gap: 7 },
  label: { fontSize: 14, fontWeight: '700', color: authColors.ink },
  field: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: 14,
    backgroundColor: authColors.field,
    paddingLeft: 14,
    paddingRight: 4,
  },
  fieldFocused: { borderColor: authColors.accent, backgroundColor: authColors.active },
  fieldInvalid: { borderColor: authColors.error },
  input: { flex: 1, minHeight: 54, color: authColors.ink, fontSize: 16, paddingVertical: 10, paddingRight: 8 },
  error: { color: authColors.error, fontSize: 13 },
  button: {
    minHeight: 54,
    paddingVertical: 13,
    paddingHorizontal: 20,
    borderRadius: 28,
    backgroundColor: authColors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    boxShadow: '0 5px 14px rgba(0, 125, 109, 0.18)',
  },
  buttonPressed: { backgroundColor: '#005F53' },
  disabled: { opacity: 0.65 },
  buttonText: { flexShrink: 1, color: '#FFFFFF', fontSize: 16, fontWeight: '700', textAlign: 'center' },
  link: { minHeight: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, paddingHorizontal: 12 },
  linkText: { fontSize: 14, fontWeight: '700', textAlign: 'center', color: authColors.accent },
  linkPrompt: { fontWeight: '400', color: authColors.muted },
  message: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: authColors.active, borderRadius: 14, padding: 14 },
  messageText: { flex: 1, color: authColors.ink, fontSize: 14, lineHeight: 20 },
});
