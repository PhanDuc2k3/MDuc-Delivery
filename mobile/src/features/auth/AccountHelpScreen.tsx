import * as Clipboard from 'expo-clipboard';
import { type ComponentRef, useRef, useState } from 'react';
import { Keyboard, TextInput, View } from 'react-native';

import { AuthButton, AuthField, AuthHeading, AuthLink, AuthMessage, authStyles } from './AuthLayout';

export function AccountHelpScreen({
  mode,
  initialAccount,
  onLogin,
}: {
  mode: 'signup' | 'recovery';
  initialAccount: string;
  onLogin: () => void;
}) {
  const signup = mode === 'signup';
  const accountInput = useRef<ComponentRef<typeof TextInput>>(null);
  const [name, setName] = useState('');
  const [account, setAccount] = useState(initialAccount);
  const [attempted, setAttempted] = useState(false);
  const [copying, setCopying] = useState(false);
  const [message, setMessage] = useState('');
  const nameError = signup && !name.trim() ? 'Nhập họ và tên.' : undefined;
  const accountError = getAccountError(account, signup);

  async function copyRequest() {
    setAttempted(true);
    if (nameError || accountError || copying) return;

    Keyboard.dismiss();
    setCopying(true);
    setMessage('');
    const request = signup
      ? `Chào anh/chị, vui lòng cấp tài khoản MDucDelivery cho em.\nHọ và tên: ${name.trim()}\nEmail công việc: ${account.trim()}`
      : `Chào anh/chị, vui lòng hỗ trợ đặt lại mật khẩu MDucDelivery cho tài khoản ${account.trim()}.`;

    try {
      const copied = await Clipboard.setStringAsync(request, { android: { isSensitive: true } });
      setMessage(copied
        ? 'Đã sao chép. Dán yêu cầu vào tin nhắn gửi cho người quản lý.'
        : 'Chưa sao chép được. Vui lòng thử lại.');
    } catch {
      setMessage('Chưa sao chép được. Vui lòng thử lại.');
    } finally {
      setCopying(false);
    }
  }

  return (
    <>
      <AuthHeading
        title={signup ? 'Yêu cầu cấp\ntài khoản' : 'Quên mật khẩu?'}
        description={signup
          ? 'Tài khoản nhân viên do người quản lý cấp. Điền thông tin để soạn yêu cầu.'
          : 'Người quản lý có thể hỗ trợ đặt lại mật khẩu cho tài khoản nội bộ của bạn.'}
      />
      <View style={authStyles.fields}>
        {signup && (
          <AuthField
            label="Họ và tên"
            icon="person-outline"
            placeholder="Nhập họ và tên"
            autoComplete="name"
            autoCapitalize="words"
            value={name}
            error={attempted ? nameError : undefined}
            returnKeyType="next"
            onSubmitEditing={() => accountInput.current?.focus()}
            onChangeText={(value) => {
              setName(value);
              setMessage('');
            }}
          />
        )}
        <AuthField
          ref={accountInput}
          label={signup ? 'Email công việc' : 'Tài khoản nội bộ'}
          icon="mail-outline"
          placeholder={signup ? 'ten@congty.vn' : 'Email hoặc tên đăng nhập'}
          autoComplete={signup ? 'email' : 'username'}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          value={account}
          error={attempted ? accountError : undefined}
          returnKeyType="done"
          onSubmitEditing={copyRequest}
          onChangeText={(value) => {
            setAccount(value);
            setMessage('');
          }}
        />
        <AuthButton
          label={copying ? 'Đang sao chép…' : 'Sao chép yêu cầu'}
          icon="copy-outline"
          onPress={copyRequest}
          disabled={copying}
        />
        {message ? <AuthMessage>{message}</AuthMessage> : null}
      </View>
      <View style={authStyles.footer}>
        <AuthLink prompt={signup ? 'Đã có tài khoản?' : undefined} label={signup ? 'Đăng nhập' : 'Về màn đăng nhập'} onPress={onLogin} />
      </View>
    </>
  );
}

function getAccountError(account: string, signup: boolean) {
  const value = account.trim();
  if (!value) return signup ? 'Nhập email công việc.' : 'Nhập email hoặc tên đăng nhập.';
  if (signup && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Nhập email công việc hợp lệ.';
  return undefined;
}
