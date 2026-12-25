import { Ionicons } from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import {
  Alert, BackHandler, Keyboard, Modal, Pressable, ScrollView, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, styles } from './ratesStyles';
import { parsePositiveDecimal } from '../../utils/parsePositiveDecimal';
import { getPreviewRates, normalizeAddress, sampleRoute, suggestAddresses } from './ratesPreview';

const fields = [
  { id: 'pickup', label: 'Địa chỉ lấy hàng', icon: 'radio-button-on-outline' },
  { id: 'destination', label: 'Địa chỉ giao hàng', icon: 'location' },
] as const;

type AddressKey = typeof fields[number]['id'];
type Form = Record<AddressKey | 'weight', string>;
type Quote = Pick<Form, AddressKey> & { rates: ReturnType<typeof getPreviewRates> };

const emptyForm: Form = { pickup: '', destination: '', weight: '' };
const formatPrice = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

export function CheckRatesScreen({ onExit }: { onExit: () => void }) {
  const [form, setForm] = useState(emptyForm);
  const [active, setActive] = useState<AddressKey | null>(null);
  const [showAll, setShowAll] = useState<AddressKey | null>(null);
  const [attempted, setAttempted] = useState(false);
  const [quote, setQuote] = useState<Quote | null>(null);
  const pickupInput = useRef<ComponentRef<typeof TextInput>>(null);
  const destinationInput = useRef<ComponentRef<typeof TextInput>>(null);
  const weightInput = useRef<ComponentRef<typeof TextInput>>(null);

  const pickup = form.pickup.trim();
  const destination = form.destination.trim();
  const weight = parsePositiveDecimal(form.weight);
  const sameAddress = !!pickup && normalizeAddress(pickup) === normalizeAddress(destination);
  const errors = {
    pickup: !pickup ? 'Nhập địa chỉ lấy hàng.' : null,
    destination: !destination ? 'Nhập địa chỉ giao hàng.' : sameAddress ? 'Địa chỉ giao phải khác địa chỉ lấy.' : null,
    weight: !weight ? 'Nhập khối lượng lớn hơn 0 kg.' : null,
  };
  const valid = !errors.pickup && !errors.destination && !errors.weight;

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (active) {
        Keyboard.dismiss();
        setActive(null);
      } else {
        onExit();
      }
      return true;
    });
    return () => back.remove();
  }, [active, onExit]);

  function update(key: keyof Form, value: string) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function replaceForm(next: Form) {
    Keyboard.dismiss();
    setActive(null);
    setShowAll(null);
    setAttempted(false);
    setForm(next);
  }

  function openOptions() {
    Keyboard.dismiss();
    setActive(null);
    Alert.alert('Tuỳ chọn tra cước', '', [
      { text: 'Đóng', style: 'cancel' },
      { text: 'Xóa biểu mẫu', style: 'destructive', onPress: () => replaceForm(emptyForm) },
      { text: 'Điền dữ liệu mẫu', onPress: () => replaceForm(sampleRoute) },
    ], { cancelable: true });
  }

  function submit() {
    setAttempted(true);
    setActive(null);
    Keyboard.dismiss();
    if (valid) setQuote({ pickup, destination, rates: getPreviewRates(weight) });
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style={quote ? 'light' : 'dark'} />
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Quay lại" onPress={onExit} style={styles.iconButton}>
          <Ionicons name="arrow-back" size={23} color={colors.ink} />
        </Pressable>
        <Text accessibilityRole="header" style={styles.title}>Tra cước</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Tuỳ chọn tra cước" onPress={openOptions} style={styles.iconButton}>
          <Ionicons name="ellipsis-horizontal-circle-outline" size={23} color={colors.ink} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View>
          {fields.map(({ id, label, icon }) => {
            const ref = id === 'pickup' ? pickupInput : destinationInput;
            const otherAddress = id === 'pickup' ? destination : pickup;
            const suggestions = active === id ? suggestAddresses(showAll === id ? '' : form[id], otherAddress) : [];
            const error = attempted ? errors[id] : null;

            return (
              <View key={id} style={styles.addressRow}>
                <View style={styles.routeColumn} importantForAccessibility="no-hide-descendants">
                  <View style={styles.routeIcon}><Ionicons name={icon} size={24} color={colors.teal} /></View>
                  {id === 'pickup' && <View style={styles.routeLine} />}
                </View>
                <View style={[styles.grow, id === 'pickup' && styles.pickupRow]}>
                  <View style={[styles.field, active === id && styles.fieldFocused, error && styles.fieldInvalid]}>
                    <TextInput
                      ref={ref}
                      accessibilityLabel={label}
                      placeholder={label}
                      placeholderTextColor={colors.muted}
                      value={form[id]}
                      onChangeText={(text) => {
                        update(id, text);
                        setActive(id);
                        setShowAll(null);
                      }}
                      onFocus={() => setActive(id)}
                      onBlur={() => setActive((previous) => previous === id ? null : previous)}
                      returnKeyType="next"
                      submitBehavior="submit"
                      onSubmitEditing={() => (id === 'pickup' ? destinationInput : weightInput).current?.focus()}
                      maxLength={180}
                      style={styles.input}
                    />
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Gợi ý ${label.toLowerCase()}`}
                      accessibilityState={{ expanded: suggestions.length > 0 }}
                      style={styles.iconButton}
                      onPress={() => {
                        if (active === id && showAll === id) {
                          setActive(null);
                          setShowAll(null);
                        } else {
                          ref.current?.focus();
                          setActive(id);
                          setShowAll(id);
                        }
                      }}
                    >
                      <Ionicons name="locate-outline" size={19} color={colors.accent} />
                    </Pressable>
                  </View>
                  {error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
                  {suggestions.length > 0 && (
                    <View style={styles.suggestions}>
                      {suggestions.map((address, index) => (
                        <Pressable
                          key={address}
                          accessibilityRole="button"
                          style={({ pressed }) => [styles.suggestion, index > 0 && styles.suggestionDivider, pressed && styles.pressed]}
                          onPress={() => {
                            update(id, address);
                            setShowAll(null);
                            (id === 'pickup' ? destinationInput : weightInput).current?.focus();
                          }}
                        >
                          <Ionicons name="location" size={17} color={colors.teal} />
                          <Text style={styles.suggestionText}>{address}</Text>
                        </Pressable>
                      ))}
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.weightSection}>
          <Text style={styles.label}>Khối lượng</Text>
          <View style={[styles.field, styles.weightField, attempted && errors.weight && styles.fieldInvalid]}>
            <Ionicons name="cube" size={19} color={colors.ink} />
            <TextInput
              ref={weightInput}
              accessibilityLabel="Khối lượng, tính bằng kg"
              placeholder="0"
              placeholderTextColor={colors.muted}
              value={form.weight}
              onChangeText={(text) => update('weight', text)}
              onFocus={() => setActive(null)}
              inputMode="decimal"
              returnKeyType="done"
              onSubmitEditing={submit}
              maxLength={10}
              style={styles.input}
            />
            <Text style={styles.unit}>kg</Text>
          </View>
          {attempted && errors.weight && <Text accessibilityLiveRegion="polite" style={styles.error}>{errors.weight}</Text>}
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={submit}
          style={({ pressed }) => [styles.checkButton, valid && styles.checkButtonReady, pressed && styles.checkButtonPressed]}
        >
          <Text style={styles.checkText}>Kiểm tra cước</Text>
        </Pressable>
      </ScrollView>

      {quote && <RatesSheet quote={quote} onClose={() => setQuote(null)} />}
    </SafeAreaView>
  );
}

function RatesSheet({ quote, onClose }: { quote: Quote; onClose: () => void }) {
  return (
    <Modal transparent animationType="slide" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable accessible={false} style={styles.backdrop} onPress={onClose} />
        <SafeAreaView edges={['bottom']} style={styles.sheet} accessibilityViewIsModal>
          <View style={styles.handle} />
          <View style={styles.sheetHeader}>
            <Text accessibilityRole="header" style={styles.sheetTitle}>Cước ước tính</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Đóng bảng cước" onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={22} color={colors.ink} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.sheetContent}>
            <View style={styles.summary}>
              <View style={styles.grow}>
                <Text style={styles.summaryAddress}>{quote.pickup}</Text>
                <Text style={styles.summaryLabel}>Điểm lấy hàng</Text>
              </View>
              <Ionicons name="arrow-forward" size={17} color={colors.teal} />
              <View style={styles.grow}>
                <Text style={[styles.summaryAddress, styles.destination]}>{quote.destination}</Text>
                <Text style={[styles.summaryLabel, styles.destination]}>Điểm giao hàng</Text>
              </View>
            </View>
            {quote.rates.map(({ id, name, delivery, icon, amount }) => (
              <View key={id} style={styles.service}>
                <View style={styles.serviceIcon}><Ionicons name={icon} size={22} color={colors.accent} /></View>
                <View style={styles.grow}>
                  <Text style={styles.serviceName}>{name}</Text>
                  <Text style={styles.summaryLabel}>{delivery}</Text>
                </View>
                <Text style={styles.amount}>{formatPrice.format(amount)}</Text>
              </View>
            ))}
            <Text style={styles.disclaimer}>Cước và thời gian giao hàng minh họa</Text>
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}
