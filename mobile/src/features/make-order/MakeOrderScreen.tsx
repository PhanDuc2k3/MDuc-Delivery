import { Ionicons } from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import { type ComponentProps, type ComponentRef, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Alert, BackHandler, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { parsePositiveDecimal } from '../../utils/parsePositiveDecimal';
import { AuthButton, AuthField, authColors } from '../auth/AuthLayout';
import { getPreviewRates } from '../rates/ratesPreview';
import { OrderConfirmation } from './OrderConfirmation';
import { contactFields, type ContactField, dialingRegions, emptyContact, isContactEdited, type OrderContact, validateContact } from './orderContact';
import { CategoryChoices, OrderParcelStep, ShippingChoices } from './OrderParcelStep';
import { OrderPaymentStep } from './OrderPaymentStep';
import { emptyParcel, type OrderParcel, type PaymentMethod, paymentMethods, validateParcel } from './orderParcel';
import { createOrderReceipt, getOrderSections, type OrderReceipt } from './orderReceipt';
import { OrderReceiptScreen, ReceiptSections } from './OrderReceiptScreen';
import { styles } from './makeOrderStyles';

const activeSteps = ['sender', 'receiver', 'parcel', 'payment', 'finish'] as const;
type Step = typeof activeSteps[number];
type ContactStep = 'sender' | 'receiver';
type Sheet = 'region' | 'category' | 'shipping';
type Confirmation = { view: 'pin' } | { view: 'success' | 'receipt'; receipt: OrderReceipt };
type Input = ComponentRef<typeof TextInput>;

const steps = ['Người gửi', 'Người nhận', 'Kiện hàng', 'Thanh toán', 'Hoàn tất'];
const stepLabels = { sender: steps[0], receiver: steps[1] };

const fields = {
  name: { icon: 'person', placeholder: 'Nhập họ và tên', autoComplete: 'name', maxLength: 100 },
  phone: { icon: 'call', placeholder: 'Nhập số điện thoại', inputMode: 'tel', autoComplete: 'tel-national', maxLength: 25 },
  email: { icon: 'mail', placeholder: 'Nhập email', inputMode: 'email', autoComplete: 'email', autoCapitalize: 'none', autoCorrect: false, maxLength: 254 },
  city: { icon: 'location', placeholder: 'Nhập tỉnh hoặc thành phố', autoComplete: 'postal-address-locality', maxLength: 100 },
  address: { icon: 'home', placeholder: 'Số nhà, đường, phường/xã', autoComplete: 'street-address', maxLength: 180 },
} satisfies Record<ContactField, Omit<ComponentProps<typeof AuthField>, 'label'>>;

export function MakeOrderScreen({ onExit, onCreate }: { onExit: () => void; onCreate: (receipt: OrderReceipt) => void }) {
  const [step, setStep] = useState<Step>('sender');
  const [draft, setDraft] = useState<Record<ContactStep, OrderContact>>({ sender: emptyContact, receiver: emptyContact });
  const [parcel, setParcel] = useState(emptyParcel);
  const [payment, setPayment] = useState<PaymentMethod>(paymentMethods[0]);
  const [attempted, setAttempted] = useState(false);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const inputRefs = useRef<Partial<Record<ContactField, Input | null>>>({});
  const contactStep = step === 'receiver' ? 'receiver' : 'sender';
  const showingContact = step === 'sender' || step === 'receiver';
  const contact = draft[contactStep];
  const errors = validateContact(contact);
  const labels = { name: `Họ tên ${stepLabels[contactStep].toLowerCase()}`, phone: 'Số điện thoại', email: 'Email', city: 'Tỉnh / Thành phố', address: 'Địa chỉ chi tiết' };
  const weight = parsePositiveDecimal(parcel.weight);
  const rates = weight ? getPreviewRates(weight) : [];
  const rate = rates.find(({ id }) => id === parcel.shipping);
  const summary = rate ? { ...draft, parcel, payment, rate } : null;

  const changeStep = useCallback((next: Step) => {
    Keyboard.dismiss();
    setAttempted(false);
    setStep(next);
  }, []);

  const back = useCallback(() => {
    Keyboard.dismiss();
    if (confirmation) {
      if (confirmation.view === 'pin') setConfirmation(null);
      return;
    }
    const previous = activeSteps[activeSteps.indexOf(step) - 1];
    if (previous) {
      changeStep(previous);
    } else if (isContactEdited(draft.sender) || isContactEdited(draft.receiver)) {
      Alert.alert('Thoát tạo đơn?', 'Thông tin đã nhập sẽ bị xóa khi bạn rời biểu mẫu.', [
        { text: 'Điền tiếp', style: 'cancel' },
        { text: 'Thoát', style: 'destructive', onPress: onExit },
      ], { cancelable: true });
    } else {
      onExit();
    }
  }, [changeStep, confirmation, draft, onExit, step]);

  useEffect(() => {
    if (confirmation?.view === 'receipt') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      back();
      return true;
    });
    return () => subscription.remove();
  }, [back, confirmation?.view]);

  function updateContact<K extends keyof OrderContact>(field: K, value: OrderContact[K]) {
    setDraft((previous) => ({ ...previous, [contactStep]: { ...previous[contactStep], [field]: value } }));
  }

  function updateParcel(patch: Partial<OrderParcel>) {
    setParcel((previous) => ({ ...previous, ...patch }));
  }

  function openSheet(next: Sheet) {
    Keyboard.dismiss();
    setSheet(next);
  }

  function submit() {
    if (showingContact) {
      const firstError = contactFields.find((field) => errors[field]);
      if (firstError) {
        setAttempted(true);
        inputRefs.current[firstError]?.focus();
        return;
      }
    } else if (step === 'parcel' && Object.values(validateParcel(parcel)).some(Boolean)) {
      setAttempted(true);
      Keyboard.dismiss();
      return;
    }

    const next = activeSteps[activeSteps.indexOf(step) + 1];
    if (next) changeStep(next);
    else if (summary) setConfirmation({ view: 'pin' });
  }

  if (confirmation?.view === 'receipt') {
    const { receipt } = confirmation;
    return <OrderReceiptScreen receipt={receipt} onBack={() => setConfirmation({ view: 'success', receipt })} />;
  }

  if (confirmation && summary) {
    return (
      <OrderConfirmation
        summary={summary}
        successful={confirmation.view === 'success'}
        onBack={back}
        onConfirm={() => {
          const receipt = createOrderReceipt(summary);
          onCreate(receipt);
          setConfirmation({ view: 'success', receipt });
        }}
        onReceipt={() => {
          if (confirmation.view === 'success') setConfirmation({ view: 'receipt', receipt: confirmation.receipt });
        }}
        onHome={onExit}
      />
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Quay lại" onPress={back} style={styles.iconButton}>
          <Ionicons name="arrow-back" size={23} color={authColors.ink} />
        </Pressable>
        <Text accessibilityRole="header" style={styles.title}>Tạo đơn</Text>
      </View>
      <ProgressSteps step={step} onSelect={changeStep} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.screen}>
        <ScrollView key={step} contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          {showingContact && contactFields.map((field, index) => {
            const next = contactFields[index + 1];
            return (
              <AuthField
                key={field}
                {...fields[field]}
                label={labels[field]}
                value={contact[field]}
                onChangeText={(value) => updateContact(field, value)}
                ref={(node) => { inputRefs.current[field] = node; }}
                error={attempted ? errors[field] : undefined}
                leading={field === 'phone' ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Mã quốc gia ${contact.region.name} ${contact.region.code}. Chọn mã khác`}
                    onPress={() => openSheet('region')}
                    style={({ pressed }) => [styles.dialButton, pressed && styles.pressed]}
                  >
                    <Text style={styles.flag}>{contact.region.flag}</Text>
                    <Text style={styles.dialCode}>{contact.region.code}</Text>
                    <Ionicons name="chevron-down" size={13} color={authColors.muted} />
                  </Pressable>
                ) : undefined}
                returnKeyType={next ? 'next' : 'done'}
                submitBehavior={next ? 'submit' : 'blurAndSubmit'}
                onSubmitEditing={next ? () => inputRefs.current[next]?.focus() : submit}
              />
            );
          })}
          {step === 'parcel' && (
            <OrderParcelStep parcel={parcel} rate={rate} attempted={attempted} onChange={updateParcel}
              onCategory={() => openSheet('category')} onShipping={() => openSheet('shipping')} />
          )}
          {step === 'payment' && <OrderPaymentStep value={payment} onSelect={setPayment} />}
          {step === 'finish' && summary && (
            <>
              <Text accessibilityRole="header" style={styles.paymentPrompt}>Kiểm tra thông tin đơn</Text>
              <ReceiptSections sections={getOrderSections(summary)} />
              <Text style={styles.reviewValue}>Bản xem thử dùng cước minh họa và chưa thực hiện giao dịch.</Text>
            </>
          )}
          {step !== 'finish' && <View style={styles.footer}><AuthButton label="Tiếp tục" onPress={submit} /></View>}
        </ScrollView>
        {step === 'finish' && (
          <View style={styles.finishFooter}><AuthButton label="Xác nhận đơn" onPress={submit} disabled={!summary} /></View>
        )}
      </KeyboardAvoidingView>

      {sheet === 'region' && (
        <OrderSheet title="Chọn mã quốc gia" onClose={() => setSheet(null)}>
          <ScrollView>
            {dialingRegions.map((region) => {
              const selected = contact.region.id === region.id;
              return (
                <Pressable
                  key={region.id}
                  accessibilityRole="radio"
                  accessibilityLabel={`${region.name} ${region.code}`}
                  accessibilityState={{ checked: selected }}
                  onPress={() => { updateContact('region', region); setSheet(null); }}
                  style={({ pressed }) => [styles.regionRow, pressed && styles.pressed]}
                >
                  <Text style={styles.flag}>{region.flag}</Text>
                  <Text style={styles.regionName}>{region.name}</Text>
                  <Text style={styles.dialCode}>{region.code}</Text>
                  <Ionicons name={selected ? 'checkmark-circle' : 'ellipse-outline'} color={selected ? authColors.accent : authColors.muted} size={20} />
                </Pressable>
              );
            })}
          </ScrollView>
        </OrderSheet>
      )}

      {sheet === 'category' && (
        <OrderSheet title="Chọn loại kiện hàng" onClose={() => setSheet(null)}>
          <CategoryChoices value={parcel.category} onSelect={(category) => { updateParcel({ category }); setSheet(null); }} />
        </OrderSheet>
      )}

      {sheet === 'shipping' && (
        <OrderSheet title="Gói giao hàng" onClose={() => setSheet(null)}>
          <ShippingChoices rates={rates} value={parcel.shipping} onSelect={(choice) => { updateParcel({ shipping: choice.id }); setSheet(null); }} />
        </OrderSheet>
      )}

    </SafeAreaView>
  );
}

function ProgressSteps({ step, onSelect }: { step: Step; onSelect: (step: Step) => void }) {
  const current = activeSteps.indexOf(step);

  return (
    <View style={styles.progress}>
      <View style={styles.progressLine} />
      {steps.map((label, index) => {
        const target = activeSteps[index];
        const state = index === current ? 'Đang nhập' : index < current ? 'Đã nhập' : 'Chưa đến bước';
        const dot = (
          <>
            <View style={[styles.stepDot, index <= current && styles.stepDotActive]}>
              {index < current ? <Ionicons name="checkmark" size={15} color="#FFFFFF" /> : <Text style={styles.stepNumber}>{index + 1}</Text>}
            </View>
            <Text style={[styles.stepLabel, index === current && styles.stepLabelActive]}>{label}</Text>
          </>
        );
        const accessibilityLabel = `Bước ${index + 1} trên ${steps.length}, ${label}. ${state}`;
        return target && index < current ? (
          <Pressable key={label} accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={() => onSelect(target)} style={styles.step}>{dot}</Pressable>
        ) : (
          <View key={label} accessible accessibilityLabel={accessibilityLabel} style={styles.step}>{dot}</View>
        );
      })}
    </View>
  );
}

function OrderSheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <Modal transparent animationType="slide" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable accessible={false} style={styles.backdrop} onPress={onClose} />
        <SafeAreaView edges={['bottom']} style={styles.sheet} accessibilityViewIsModal>
          <View style={styles.handle} />
          <View style={styles.sheetHeading}>
            <Text accessibilityRole="header" style={styles.sheetTitle}>{title}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Đóng" onPress={onClose} style={styles.iconButton}>
              <Ionicons name="close" size={22} color={authColors.ink} />
            </Pressable>
          </View>
          {children}
        </SafeAreaView>
      </View>
    </Modal>
  );
}
