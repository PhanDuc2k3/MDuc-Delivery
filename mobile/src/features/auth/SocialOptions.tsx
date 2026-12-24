import { Ionicons } from '@react-native-vector-icons/ionicons';
import { Alert, Image, Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';

import { authColors } from './AuthLayout';

const providers = [
  { name: 'Facebook', icon: 'logo-facebook', color: '#0866FF' },
  { name: 'Google' },
  { name: 'Apple', icon: 'logo-apple', color: '#151918' },
] as const;

export function SocialOptions({
  compact = false,
  onPreviewAccountSetup,
}: {
  compact?: boolean;
  onPreviewAccountSetup?: () => void;
}) {
  return (
    <View style={compact ? styles.row : styles.stack}>
      {providers.map((provider) => (
        <Pressable
          key={provider.name}
          accessibilityRole="button"
          accessibilityLabel={`Tiếp tục với ${provider.name}`}
          onPress={() => {
            Keyboard.dismiss();
            Alert.alert(
              provider.name,
              'Phương thức này đang chờ tích hợp hệ thống xác thực.',
              onPreviewAccountSetup
                ? [{ text: 'Đóng', style: 'cancel' }, { text: 'Xem thử thiết lập', onPress: onPreviewAccountSetup }]
                : undefined,
            );
          }}
          style={({ pressed }) => [
            styles.provider,
            compact && styles.compact,
            pressed && styles.pressed,
          ]}
        >
          {provider.name === 'Google' ? (
            <Image
              source={require('../../../assets/auth/google-g.png')}
              resizeMode="contain"
              style={styles.logo}
              accessible={false}
            />
          ) : <Ionicons name={provider.icon} size={22} color={provider.color} />}
          {!compact && <Text style={styles.label}>Tiếp tục với {provider.name}</Text>}
        </Pressable>
      ))}
    </View>
  );
}

export function AuthDivider({ label }: { label: string }) {
  return (
    <View style={styles.divider}>
      <View style={styles.line} />
      <Text style={styles.dividerLabel}>{label}</Text>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 11 },
  row: { flexDirection: 'row', gap: 14, justifyContent: 'center' },
  provider: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: authColors.border,
    borderRadius: 13,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  compact: { width: 72, minHeight: 54 },
  pressed: { backgroundColor: authColors.active, borderColor: authColors.accent },
  logo: { width: 20, height: 20 },
  label: { color: authColors.ink, textAlign: 'center', fontSize: 14, fontWeight: '600', flexShrink: 1 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  line: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: authColors.border },
  dividerLabel: { color: authColors.muted, textAlign: 'center', fontSize: 14 },
});
