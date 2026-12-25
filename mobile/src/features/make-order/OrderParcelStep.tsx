import { Ionicons } from '@react-native-vector-icons/ionicons';
import { type ComponentProps, type ComponentRef, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { parsePositiveDecimal } from '../../utils/parsePositiveDecimal';
import { authColors } from '../auth/AuthLayout';
import { formatVnd } from '../wallet/walletPreview';
import { styles } from './makeOrderStyles';
import { categories, dimensions, type OrderParcel, type ShippingRate, validateParcel } from './orderParcel';

type IconName = ComponentProps<typeof Ionicons>['name'];
type Input = ComponentRef<typeof TextInput>;

export function OrderParcelStep({ parcel, rate, attempted, onChange, onCategory, onShipping }: {
  parcel: OrderParcel;
  rate?: ShippingRate;
  attempted: boolean;
  onChange: (patch: Partial<OrderParcel>) => void;
  onCategory: () => void;
  onShipping: () => void;
}) {
  const errors = validateParcel(parcel);
  const dimensionInputs = useRef<Partial<Record<typeof dimensions[number]['id'], Input | null>>>({});
  const shipping = rate ? `${rate.name} · ${formatVnd(rate.amount)}` : undefined;

  return (
    <>
      <SelectField label="Loại kiện hàng" placeholder="Chọn loại kiện hàng" icon="cube-outline" value={parcel.category ?? undefined}
        error={attempted && errors.category ? 'Chọn loại kiện hàng.' : undefined} onPress={onCategory} />

      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>Khối lượng</Text>
        <MeasureInput label="Khối lượng" unit="kg" value={parcel.weight} onChangeText={(weight) => onChange({ weight })}
          invalid={attempted && errors.weight} onNext={() => dimensionInputs.current.length?.focus()} />
        {attempted && errors.weight && <FieldError>Nhập khối lượng lớn hơn 0 kg.</FieldError>}
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>Kích thước</Text>
        <View style={styles.dimensionRow}>
          {dimensions.map(({ id, label }, index) => {
            const next = dimensions[index + 1]?.id;
            return (
              <View key={id} style={styles.dimension}>
                <Text style={styles.dimensionLabel}>{label}</Text>
                <MeasureInput label={`Chiều ${label.toLowerCase()}`} unit="cm" value={parcel[id]} onChangeText={(value) => onChange({ [id]: value })}
                  inputRef={(node) => { dimensionInputs.current[id] = node; }}
                  invalid={attempted && !parsePositiveDecimal(parcel[id])} onNext={next ? () => dimensionInputs.current[next]?.focus() : undefined} />
              </View>
            );
          })}
        </View>
        {attempted && errors.dimensions && <FieldError>Nhập đủ chiều dài, rộng và cao lớn hơn 0 cm.</FieldError>}
      </View>

      <SelectField label="Gói giao hàng" placeholder="Chọn gói giao hàng" icon={rate?.icon ?? 'bus-outline'} value={shipping}
        error={attempted && errors.shipping ? 'Chọn gói giao hàng.' : undefined} onPress={onShipping} />
    </>
  );
}

function MeasureInput({ label, unit, value, invalid, onChangeText, inputRef, onNext }: {
  label: string;
  unit: 'kg' | 'cm';
  value: string;
  invalid: boolean;
  onChangeText: (value: string) => void;
  inputRef?: (node: Input | null) => void;
  onNext?: () => void;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.measureField, focused && styles.fieldFocused, invalid && styles.fieldInvalid]}>
      <TextInput
        ref={inputRef}
        accessibilityLabel={`${label}, ${unit}`}
        inputMode="decimal"
        maxLength={10}
        placeholder="0"
        placeholderTextColor={authColors.muted}
        selectionColor={authColors.accent}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        returnKeyType={onNext ? 'next' : 'done'}
        submitBehavior={onNext ? 'submit' : 'blurAndSubmit'}
        onSubmitEditing={onNext}
        style={styles.measureInput}
      />
      <Text style={styles.unit}>{unit}</Text>
    </View>
  );
}

function SelectField({ label, placeholder, icon, value, error, onPress }: {
  label: string;
  placeholder: string;
  icon: IconName;
  value?: string;
  error?: string;
  onPress: () => void;
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={value ? `${label}, ${value}` : placeholder} onPress={onPress}
        style={({ pressed }) => [styles.selectField, pressed && styles.pressed, !!error && styles.fieldInvalid]}>
        <Ionicons name={icon} size={19} color={value ? authColors.accent : authColors.muted} />
        <Text style={[styles.selectValue, !value && styles.placeholder]}>{value ?? placeholder}</Text>
        <Ionicons name="chevron-down" size={16} color={authColors.muted} />
      </Pressable>
      {error && <FieldError>{error}</FieldError>}
    </View>
  );
}

function FieldError({ children }: { children: string }) {
  return <Text accessibilityLiveRegion="polite" style={styles.error}>{children}</Text>;
}

export function CategoryChoices({ value, onSelect }: { value: OrderParcel['category']; onSelect: (category: typeof categories[number]) => void }) {
  return (
    <ScrollView>
      {categories.map((category) => (
        <Pressable key={category} accessibilityRole="radio" accessibilityState={{ checked: category === value }} onPress={() => onSelect(category)}
          style={({ pressed }) => [styles.regionRow, pressed && styles.pressed]}>
          <Text style={styles.regionName}>{category}</Text>
          <Ionicons name={category === value ? 'radio-button-on' : 'radio-button-off'} color={authColors.accent} size={20} />
        </Pressable>
      ))}
    </ScrollView>
  );
}

export function ShippingChoices({ rates, value, onSelect }: { rates: ShippingRate[]; value: OrderParcel['shipping']; onSelect: (rate: ShippingRate) => void }) {
  return (
    <ScrollView contentContainerStyle={styles.shippingList}>
      {rates.length === 0 ? <Text style={styles.reviewValue}>Nhập khối lượng lớn hơn 0 kg để xem các gói giao hàng.</Text> : (
        <>
          {rates.map((rate) => {
            const selected = rate.id === value;
            return (
              <Pressable key={rate.id} accessibilityRole="radio" accessibilityState={{ checked: selected }}
                accessibilityLabel={`${rate.name}, ${rate.delivery}, ${formatVnd(rate.amount)}`} onPress={() => onSelect(rate)}
                style={({ pressed }) => [styles.optionCard, selected && styles.optionSelected, pressed && styles.pressed]}>
                <View style={styles.shippingIcon}><Ionicons name={rate.icon} size={22} color={authColors.accent} /></View>
                <View style={styles.flex}>
                  <Text style={styles.optionTitle}>{rate.name}</Text>
                  <Text style={styles.reviewValue}>{rate.delivery}</Text>
                </View>
                <Text style={styles.amount}>{formatVnd(rate.amount)}</Text>
              </Pressable>
            );
          })}
          <Text style={styles.reviewValue}>Cước và thời gian giao hàng minh họa.</Text>
        </>
      )}
    </ScrollView>
  );
}
