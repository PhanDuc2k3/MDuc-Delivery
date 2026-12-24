import { Ionicons } from '@react-native-vector-icons/ionicons';
import { type ComponentProps, useState } from 'react';
import { Pressable } from 'react-native';

import { AuthField, authColors, authStyles } from './AuthLayout';

type PasswordFieldProps = Pick<ComponentProps<typeof AuthField>,
  'ref' | 'label' | 'value' | 'error' | 'autoComplete' | 'returnKeyType' |
  'submitBehavior' | 'onSubmitEditing' | 'onChangeText'
>;

export function PasswordField({ label, ...input }: PasswordFieldProps) {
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

export function getConfirmationError(password: string, confirmation: string) {
  if (!confirmation) return 'Nhập lại mật khẩu.';
  return password === confirmation ? undefined : 'Hai mật khẩu không khớp.';
}
