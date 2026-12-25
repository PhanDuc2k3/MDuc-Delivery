import { Ionicons } from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DigitKeypad } from '../../components/DigitKeypad';
import { AuthButton, authColors } from '../auth/AuthLayout';
import { formatVnd, walletDemoPin } from '../wallet/walletPreview';
import { styles } from './makeOrderStyles';
import { type OrderSummary } from './orderReceipt';
import { confirmationStyles as layout } from './confirmationStyles';

export function OrderConfirmation({ summary, successful, onBack, onConfirm, onReceipt, onHome }: {
  summary: OrderSummary;
  successful: boolean;
  onBack: () => void;
  onConfirm: () => void;
  onReceipt: () => void;
  onHome: () => void;
}) {
  const [pin, setPin] = useState('');
  const [invalid, setInvalid] = useState(false);
  const submitted = useRef(false);

  function confirm() {
    if (submitted.current || pin.length !== walletDemoPin.length) return;
    setPin('');
    if (pin !== walletDemoPin) {
      setInvalid(true);
      return;
    }
    submitted.current = true;
    onConfirm();
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style={successful ? 'light' : 'dark'} />
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Quay lại" onPress={onBack} style={styles.iconButton}>
          <Ionicons name="arrow-back" size={23} color={authColors.ink} />
        </Pressable>
        <Text accessibilityRole="header" style={styles.title}>Tạo đơn</Text>
      </View>

      <ScrollView contentContainerStyle={layout.pinContent}>
        <View style={layout.pinInfo}>
          <Text accessibilityRole="header" style={layout.pinTitle}>Nhập PIN để xác nhận</Text>
          <Text style={layout.muted}>{formatVnd(summary.rate.amount)} · {summary.payment.title}</Text>
          <View accessible accessibilityLabel={`Đã nhập ${pin.length} trên ${walletDemoPin.length} chữ số`} style={layout.pinSlots}>
            {Array.from({ length: walletDemoPin.length }, (_, index) => (
              <View key={index} style={[layout.pinSlot, index === pin.length && layout.currentSlot, invalid && layout.invalidSlot]}>
                {index < pin.length && <View style={layout.pinDot} />}
              </View>
            ))}
          </View>
          <Text style={layout.muted}>PIN thử {walletDemoPin}</Text>
          {invalid && <Text accessibilityLiveRegion="polite" style={styles.error}>PIN chưa đúng. Hãy nhập lại.</Text>}
        </View>
        <View style={layout.pinActions}>
          <AuthButton label="Tiếp tục" disabled={pin.length !== walletDemoPin.length || successful} onPress={confirm} />
          <DigitKeypad
            onDigit={(digit) => { setInvalid(false); setPin((previous) => (previous + digit).slice(0, walletDemoPin.length)); }}
            onDelete={() => { setInvalid(false); setPin((previous) => previous.slice(0, -1)); }}
          />
        </View>
      </ScrollView>

      {successful && (
        <Modal transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={onHome}>
          <View style={layout.successOverlay}>
            <View style={layout.successCard} accessibilityViewIsModal>
              <View style={layout.successHalo}>
                <View style={layout.successIcon}><Ionicons name="checkmark" size={38} color="#FFFFFF" /></View>
              </View>
              <Text accessibilityRole="header" style={layout.successTitle}>Đơn mẫu đã được xác nhận</Text>
              <Text style={[layout.muted, layout.center]}>Bạn có thể xem, lưu hoặc chia sẻ biên nhận điện tử.</Text>
              <View style={layout.successActions}>
                <AuthButton label="Xem biên nhận" onPress={onReceipt} />
                <Pressable accessibilityRole="button" onPress={onHome} style={({ pressed }) => [layout.homeButton, pressed && layout.homePressed]}>
                  <Text style={layout.homeLabel}>Trang chủ</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}
