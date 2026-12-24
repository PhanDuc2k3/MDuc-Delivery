import { Ionicons } from '@react-native-vector-icons/ionicons';
import { type ComponentProps, type ComponentRef, useRef, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AuthButton, AuthField, AuthHeading, AuthLink, AuthMessage, authColors, authStyles } from './AuthLayout';
import { AuthDivider, SocialOptions } from './SocialOptions';

type CredentialsProps = {
  mode: 'login' | 'signup';
  account: string;
  rememberAccount: boolean;
  onAccountChange: (value: string) => void;
  onRememberChange: (value: boolean) => void;
  onValidSubmit: () => void;
  onRecovery?: () => void;
  onAccountHelp?: () => void;
  onAlternate: () => void;
};

export function CredentialsScreen({
  mode,
  account,
  rememberAccount,
  onAccountChange,
  onRememberChange,
  onValidSubmit,
  onRecovery,
  onAccountHelp,
  onAlternate,
}: CredentialsProps) {
  const signup = mode === 'signup';
  const passwordInput = useRef<ComponentRef<typeof TextInput>>(null);
  const confirmationInput = useRef<ComponentRef<typeof TextInput>>(null);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [attempted, setAttempted] = useState(false);
  const [showServiceMessage, setShowServiceMessage] = useState(false);
  const accountError = getAccountError(account, signup);
  const passwordError = password ? undefined : 'Nhập mật khẩu.';
  const confirmationError = signup ? getConfirmationError(password, confirmation) : undefined;

  function submit() {
    setAttempted(true);
    if (accountError || passwordError || confirmationError) return;

    Keyboard.dismiss();
    setShowServiceMessage(true);
    onValidSubmit();
  }

  return (
    <>
      <AuthHeading title={signup ? 'Tạo tài khoản\ncủa bạn' : 'Đăng nhập\nvào tài khoản'} />
      <View style={styles.fields}>
        <AuthField
          label={signup ? 'Email' : 'Tài khoản nội bộ'}
          showLabel={false}
          icon="mail"
          placeholder={signup ? 'Email' : 'Email hoặc tên đăng nhập'}
          autoComplete={signup ? 'email' : 'username'}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          value={account}
          error={attempted ? accountError : undefined}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordInput.current?.focus()}
          onChangeText={(value) => {
            onAccountChange(value);
            setShowServiceMessage(false);
          }}
        />
        <PasswordField
          ref={passwordInput}
          label="Mật khẩu"
          autoComplete={signup ? 'new-password' : 'current-password'}
          value={password}
          error={attempted ? passwordError : undefined}
          returnKeyType={signup ? 'next' : 'go'}
          submitBehavior={signup ? 'submit' : undefined}
          onSubmitEditing={signup ? () => confirmationInput.current?.focus() : submit}
          onChangeText={(value) => {
            setPassword(value);
            setShowServiceMessage(false);
          }}
        />
        {signup && (
          <PasswordField
            ref={confirmationInput}
            label="Xác nhận mật khẩu"
            autoComplete="new-password"
            value={confirmation}
            error={attempted ? confirmationError : undefined}
            returnKeyType="go"
            onSubmitEditing={submit}
            onChangeText={(value) => {
              setConfirmation(value);
              setShowServiceMessage(false);
            }}
          />
        )}
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: rememberAccount }}
          onPress={() => onRememberChange(!rememberAccount)}
          style={styles.remember}
        >
          <View style={[styles.checkbox, rememberAccount && styles.checked]}>
            {rememberAccount && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
          </View>
          <Text style={styles.rememberLabel}>Ghi nhớ tên tài khoản</Text>
        </Pressable>
        <AuthButton label={signup ? 'Đăng ký' : 'Đăng nhập'} onPress={submit} />
        {showServiceMessage && (
          <>
            <AuthMessage>{signup
              ? 'Đăng ký đang chờ kết nối. Bạn có thể yêu cầu người quản lý cấp tài khoản nội bộ.'
              : 'Đăng nhập đang chờ kết nối với hệ thống xác thực.'}
            </AuthMessage>
            {onAccountHelp && <AuthLink label="Yêu cầu cấp tài khoản" onPress={onAccountHelp} />}
          </>
        )}
      </View>
      {onRecovery && <AuthLink label="Quên mật khẩu?" onPress={onRecovery} />}
      <View style={styles.social}>
        <AuthDivider label="hoặc tiếp tục với" />
        <SocialOptions compact />
      </View>
      <View style={authStyles.footer}>
        <AuthLink
          prompt={signup ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}
          label={signup ? 'Đăng nhập' : 'Đăng ký'}
          onPress={onAlternate}
        />
      </View>
    </>
  );
}

type PasswordFieldProps = Pick<ComponentProps<typeof AuthField>,
  'ref' | 'label' | 'value' | 'error' | 'autoComplete' | 'returnKeyType' |
  'submitBehavior' | 'onSubmitEditing' | 'onChangeText'
>;

function PasswordField({ label, ...input }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <AuthField
      {...input}
      label={label}
      placeholder={label}
      showLabel={false}
      icon="lock-closed"
      secureTextEntry={!visible}
      autoCapitalize="none"
      autoCorrect={false}
      trailing={(focused) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${visible ? 'Ẩn' : 'Hiện'} ${label.toLowerCase()}`}
          onPress={() => setVisible((previous) => !previous)}
          style={authStyles.iconControl}
        >
          <Ionicons
            name={visible ? 'eye-off-outline' : 'eye-outline'}
            size={20}
            color={focused ? authColors.accent : authColors.muted}
          />
        </Pressable>
      )}
    />
  );
}

function getConfirmationError(password: string, confirmation: string) {
  if (!confirmation) return 'Nhập lại mật khẩu.';
  return password === confirmation ? undefined : 'Hai mật khẩu không khớp.';
}

function getAccountError(account: string, signup: boolean) {
  const value = account.trim();
  if (!value) return signup ? 'Nhập email.' : 'Nhập email hoặc tên đăng nhập.';
  if (signup && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Nhập email hợp lệ.';
  return undefined;
}

const styles = StyleSheet.create({
  fields: { gap: 14 },
  remember: { flexDirection: 'row', alignItems: 'center', alignSelf: 'center', gap: 9, minHeight: 36 },
  checkbox: { width: 20, height: 20, borderRadius: 5, borderWidth: 1.5, borderColor: authColors.accent, alignItems: 'center', justifyContent: 'center' },
  checked: { backgroundColor: authColors.accent },
  rememberLabel: { color: authColors.ink, fontSize: 14, flexShrink: 1 },
  social: { gap: 20, marginTop: 38 },
});
