import { Ionicons } from '@react-native-vector-icons/ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DigitKeypad } from '../../components/DigitKeypad';
import { AuthButton, authColors } from '../auth/AuthLayout';
import {
  type WalletMethod, type WalletPreview, type WalletTransaction,
  formatVnd, formatWalletDate, isTopUpAmount, maxTopUp, minTopUp, walletDemoPin, walletMethods,
} from './walletPreview';
import { styles } from './walletStyles';

type Step = 'wallet' | 'history' | 'amount' | 'method' | 'pin';
const previousStep = { history: 'wallet', amount: 'wallet', method: 'amount', pin: 'method' } as const;
const presets = [
  [20_000, 50_000, 100_000],
  [200_000, 300_000, 500_000],
  [750_000, 1_000_000, 2_000_000],
];

export function WalletScreen({ name, wallet, onExit, onAddCard, onTopUp }: {
  name: string;
  wallet: WalletPreview;
  onExit: () => void;
  onAddCard: () => void;
  onTopUp: (amount: number, method: WalletMethod, date: Date) => void;
}) {
  const [step, setStep] = useState<Step>('wallet');
  const [digits, setDigits] = useState('');
  const [method, setMethod] = useState<WalletMethod>();
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);
  const [receipt, setReceipt] = useState<number | null>(null);
  const submitted = useRef(false);
  const amount = Number(digits);
  const balance = wallet.transactions.reduce((sum, transaction) => sum + transaction.amount, 0);
  const methods = walletMethods.filter(({ id }) => id !== 'extra-card' || wallet.extraCard);

  const back = useCallback(() => {
    if (step === 'wallet') {
      onExit();
      return;
    }
    setPin('');
    setPinError(false);
    setStep(previousStep[step]);
  }, [onExit, step]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      back();
      return true;
    });
    return () => subscription.remove();
  }, [back]);

  function startTopUp() {
    submitted.current = false;
    setDigits('');
    setMethod(undefined);
    setPin('');
    setPinError(false);
    setStep('amount');
  }

  function confirmTopUp() {
    if (submitted.current || !method || !isTopUpAmount(amount) || pin.length !== walletDemoPin.length) return;
    if (pin !== walletDemoPin) {
      setPin('');
      setPinError(true);
      return;
    }
    submitted.current = true;
    onTopUp(amount, method, new Date());
    setPin('');
    setReceipt(amount);
  }

  function closeReceipt() {
    setReceipt(null);
    setStep('wallet');
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Quay lại" onPress={back} style={styles.back}>
          <Ionicons name="arrow-back" size={23} color={authColors.ink} />
        </Pressable>
        <Text accessibilityRole="header" style={styles.heading}>
          {step === 'wallet' ? 'Ví của tôi' : step === 'history' ? 'Lịch sử giao dịch' : 'Nạp tiền vào ví'}
        </Text>
      </View>
      <ScrollView key={step} contentContainerStyle={styles.content}>
        {step === 'wallet' && (
          <>
            <LinearGradient colors={['#087465', '#0D937D', '#19B49D']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
              <View pointerEvents="none" importantForAccessibility="no-hide-descendants" style={styles.art}>
                <View style={styles.ring} />
                <View style={styles.tile} />
                <Ionicons name="wallet-outline" size={81} color="#FFFFFF4D" style={styles.artIcon} />
              </View>
              <View style={styles.cardHeader}>
                <Text style={styles.cardName} numberOfLines={2}>{name}</Text>
                <Text style={styles.demo}>Ví mẫu</Text>
              </View>
              <Text style={styles.cardLabel}>Số dư khả dụng</Text>
              <Text style={styles.balance}>{formatVnd(balance)}</Text>
              <Pressable accessibilityRole="button" onPress={startTopUp} style={({ pressed }) => [styles.topUp, pressed && styles.pressed]}>
                <Ionicons name="add-circle-outline" size={19} color={authColors.accent} />
                <Text style={styles.link}>Nạp tiền</Text>
              </Pressable>
            </LinearGradient>
            <View style={styles.sectionHeader}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>Lịch sử giao dịch</Text>
              <Pressable accessibilityRole="button" onPress={() => setStep('history')} style={styles.linkButton}>
                <Text style={styles.link}>Xem tất cả</Text>
                <Ionicons name="chevron-forward" size={14} color={authColors.accent} />
              </Pressable>
            </View>
            <TransactionRows transactions={wallet.transactions.slice(0, 4)} />
          </>
        )}
        {step === 'history' && <TransactionRows transactions={wallet.transactions} />}
        {step === 'amount' && (
          <>
            <Text style={styles.instructions}>Nhập số tiền muốn nạp</Text>
            <View style={styles.amountBox}>
              <Text accessibilityLiveRegion="polite" style={styles.amount}>{formatVnd(amount)}</Text>
            </View>
            <Text style={styles.instructions}>{formatVnd(minTopUp)} đến {formatVnd(maxTopUp)}</Text>
            <View style={styles.presets}>
              {presets.map((row) => (
                <View key={row[0]} style={styles.presetRow}>
                  {row.map((value) => (
                    <Pressable
                      key={value}
                      accessibilityRole="button"
                      accessibilityState={{ selected: amount === value }}
                      onPress={() => setDigits(String(value))}
                      style={[styles.preset, amount === value && styles.active]}
                    >
                      <Text style={styles.link}>{formatVnd(value)}</Text>
                    </Pressable>
                  ))}
                </View>
              ))}
            </View>
            <AuthButton label="Tiếp tục" disabled={!isTopUpAmount(amount)} onPress={() => setStep('method')} />
            <DigitKeypad
              onDigit={(digit) => setDigits((value) => (value + digit).replace(/^0+/, '').slice(0, 8))}
              onDelete={() => setDigits((value) => value.slice(0, -1))}
            />
          </>
        )}
        {step === 'method' && (
          <>
            <Text style={styles.methodIntro}>Chọn phương thức nạp {formatVnd(amount)}</Text>
            <View style={styles.methods} accessibilityRole="radiogroup">
              {methods.map((option) => {
                const checked = method?.id === option.id;
                return (
                  <Pressable key={option.id} accessibilityRole="radio" accessibilityState={{ checked }} onPress={() => setMethod(option)} style={[styles.method, checked && styles.active]}>
                    <View style={styles.methodIcon}><Ionicons name={option.icon} size={21} color={option.color} /></View>
                    <Text style={styles.methodTitle}>{option.title}</Text>
                    <Ionicons name={checked ? 'radio-button-on' : 'radio-button-off'} size={22} color={authColors.accent} />
                  </Pressable>
                );
              })}
            </View>
            {!wallet.extraCard && (
              <Pressable accessibilityRole="button" onPress={() => { onAddCard(); setMethod(walletMethods[4]); }} style={styles.addCard}>
                <Ionicons name="add" size={19} color={authColors.accent} />
                <Text style={styles.link}>Thêm thẻ mẫu</Text>
              </Pressable>
            )}
            <View style={styles.footer}>
              <AuthButton label="Tiếp tục" disabled={!method} onPress={() => setStep('pin')} />
            </View>
          </>
        )}
        {step === 'pin' && (
          <>
            <View style={styles.pinIntro}>
              <Text accessibilityRole="header" style={styles.pinTitle}>Nhập PIN để xác nhận</Text>
              <Text style={styles.instructions}>{formatVnd(amount)} · {method?.title}</Text>
              <View accessible accessibilityLabel={`Đã nhập ${pin.length} trên ${walletDemoPin.length} chữ số`} style={styles.pinSlots}>
                {Array.from({ length: walletDemoPin.length }, (_, index) => (
                  <View key={index} style={[styles.pinSlot, index === pin.length && styles.active]}>
                    {index < pin.length && <View style={styles.dot} />}
                  </View>
                ))}
              </View>
              <Text style={styles.instructions}>PIN thử: {walletDemoPin}</Text>
              {pinError && <Text accessibilityLiveRegion="polite" style={styles.error}>PIN chưa đúng. Hãy nhập lại.</Text>}
            </View>
            <AuthButton label="Xác nhận nạp tiền" disabled={pin.length !== walletDemoPin.length || receipt !== null} onPress={confirmTopUp} />
            <DigitKeypad
              onDigit={(digit) => { setPinError(false); setPin((value) => (value + digit).slice(0, walletDemoPin.length)); }}
              onDelete={() => { setPinError(false); setPin((value) => value.slice(0, -1)); }}
            />
          </>
        )}
      </ScrollView>
      <Modal visible={receipt !== null} transparent animationType="fade" onRequestClose={closeReceipt}>
        <SafeAreaView style={styles.overlay}>
          <View accessibilityViewIsModal style={styles.dialog}>
            <View style={styles.successRing}>
              <Ionicons name="wallet" size={30} color="#FFFFFF" />
            </View>
            <Text accessibilityRole="header" style={styles.successTitle}>Nạp tiền thành công</Text>
            {receipt !== null && <Text style={styles.instructions}>{formatVnd(receipt)} đã được cộng vào ví mẫu.</Text>}
            <AuthButton label="Về ví của tôi" onPress={closeReceipt} />
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

function TransactionRows({ transactions }: { transactions: WalletTransaction[] }) {
  return (
    <View>
      {transactions.map(({ id, amount, title, description, date }) => (
        <View key={id} style={styles.transaction}>
          <View style={styles.transactionIcon}>
            <Ionicons name={amount > 0 ? 'arrow-down-outline' : 'receipt-outline'} size={20} color={authColors.accent} />
          </View>
          <View style={styles.transactionBody}>
            <Text style={styles.transactionTitle}>{title}</Text>
            <Text style={styles.transactionDetail}>{description} · {formatWalletDate(date)}</Text>
          </View>
          <Text style={[styles.transactionAmount, amount > 0 && styles.credit]}>
            {amount > 0 ? '+' : '−'}{formatVnd(Math.abs(amount))}
          </Text>
        </View>
      ))}
    </View>
  );
}
