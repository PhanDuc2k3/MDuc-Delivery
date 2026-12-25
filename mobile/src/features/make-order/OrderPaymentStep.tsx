import { Ionicons } from '@react-native-vector-icons/ionicons';
import { Pressable, Text, View } from 'react-native';

import { authColors } from '../auth/AuthLayout';
import { styles } from './makeOrderStyles';
import { type PaymentMethod, paymentMethods } from './orderParcel';

export function OrderPaymentStep({ value, onSelect }: { value: PaymentMethod; onSelect: (method: PaymentMethod) => void }) {
  return (
    <>
      <Text accessibilityRole="header" style={styles.paymentPrompt}>Chọn phương thức thanh toán</Text>
      <View style={styles.paymentList}>
        {paymentMethods.map((method) => {
          const selected = method.id === value.id;
          return (
            <Pressable key={method.id} accessibilityRole="radio" accessibilityState={{ checked: selected }} onPress={() => onSelect(method)}
              style={({ pressed }) => [styles.optionCard, styles.paymentOption, selected && styles.optionSelected, pressed && styles.pressed]}>
              <Ionicons name={method.icon} size={22} color={method.color} />
              <Text style={[styles.optionTitle, styles.flex]}>{method.title}</Text>
              <Ionicons name={selected ? 'radio-button-on' : 'radio-button-off'} size={21} color={authColors.accent} />
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.reviewValue}>Phương thức thanh toán dùng cho bản xem thử.</Text>
    </>
  );
}
