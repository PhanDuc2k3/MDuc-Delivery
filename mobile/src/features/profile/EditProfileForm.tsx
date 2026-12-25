import { Ionicons } from '@react-native-vector-icons/ionicons';
import { type ComponentProps, useState } from 'react';
import { Keyboard, Pressable, Text, TextInput, View } from 'react-native';

import { type HomeProfile } from '../home/homePreview';
import { emailPattern, formatBirthDate, isValidBirthDate } from './profileFields';
import { profileCopy, type ProfileCopy } from './profileSettings';
import { profileStyles as styles, type ProfileColors } from './profileStyles';

type Draft = Required<Pick<HomeProfile, 'fullName' | 'nickname' | 'birthDate' | 'email' | 'country' | 'phone' | 'gender' | 'address'>>;
type FieldKey = Exclude<keyof Draft, 'gender'>;
type Icon = ComponentProps<typeof Ionicons>['name'];

const fields: { key: FieldKey; icon?: Icon; props?: ComponentProps<typeof TextInput> }[] = [
  { key: 'fullName', props: { autoComplete: 'name' } },
  { key: 'nickname' },
  { key: 'birthDate', icon: 'calendar-outline', props: { keyboardType: 'number-pad' } },
  { key: 'email', icon: 'mail-outline', props: { keyboardType: 'email-address', autoComplete: 'email', autoCapitalize: 'none', autoCorrect: false } },
  { key: 'country', icon: 'globe-outline', props: { autoComplete: 'country' } },
  { key: 'phone', icon: 'call-outline', props: { keyboardType: 'phone-pad', autoComplete: 'tel' } },
];

export function EditProfileForm({ profile, copy, colors, onSave }: {
  profile: HomeProfile;
  copy: ProfileCopy;
  colors: ProfileColors;
  onSave: (profile: HomeProfile) => void;
}) {
  const [draft, setDraft] = useState<Draft>(() => ({
    fullName: profile.fullName ?? profile.name,
    nickname: profile.nickname ?? '',
    birthDate: profile.birthDate ?? '',
    email: profile.email ?? '',
    country: profile.country ?? '',
    phone: profile.phone ?? '',
    gender: profile.gender ?? '',
    address: profile.address ?? '',
  }));
  const [attempted, setAttempted] = useState(false);
  const [genderOpen, setGenderOpen] = useState(false);
  const [focused, setFocused] = useState<FieldKey>();
  const phone = draft.phone.trim();
  const phoneDigits = phone.replace(/\D/g, '').length;
  const errors: Partial<Record<FieldKey, string>> = {
    fullName: draft.fullName.trim() ? undefined : copy.nameError,
    birthDate: draft.birthDate && !isValidBirthDate(draft.birthDate) ? copy.dateError : undefined,
    email: draft.email.trim() && !emailPattern.test(draft.email.trim()) ? copy.emailError : undefined,
    phone: phone && (!/^\+?[\d\s().-]+$/.test(phone) || phoneDigits < 7 || phoneDigits > 15) ? copy.phoneError : undefined,
  };
  const genders = profileCopy.vi.genders;
  const genderLabel = copy.genders[genders.indexOf(draft.gender)] ?? copy.gender;

  function update(key: keyof Draft, value: string) {
    setDraft((previous) => ({ ...previous, [key]: key === 'birthDate' ? formatBirthDate(value) : value }));
  }

  function save() {
    setAttempted(true);
    if (Object.values(errors).some(Boolean)) return;
    Keyboard.dismiss();
    const fullName = draft.fullName.trim();
    const nickname = draft.nickname.trim();
    onSave({
      ...profile,
      ...draft,
      name: nickname || fullName,
      fullName,
      nickname,
      email: draft.email.trim(),
      country: draft.country.trim(),
      phone,
      address: draft.address.trim(),
    });
  }

  function renderField({ key, icon, props }: (typeof fields)[number]) {
    const error = attempted ? errors[key] : undefined;
    const borderColor = error ? colors.danger : focused === key ? colors.accent : colors.field;
    return (
      <View key={key}>
        <View style={[styles.field, { backgroundColor: colors.field, borderColor }]}>
          <TextInput
            {...props}
            accessibilityLabel={copy[key]}
            placeholder={copy[key]}
            value={draft[key]}
            onChangeText={(value) => update(key, value)}
            onFocus={() => setFocused(key)}
            onBlur={() => setFocused(undefined)}
            placeholderTextColor={colors.muted}
            selectionColor={colors.accent}
            style={[styles.input, { color: colors.ink }]}
          />
          {icon && <Ionicons name={icon} size={18} color={colors.muted} />}
        </View>
        {error && <Text accessibilityLiveRegion="polite" style={[styles.fieldError, { color: colors.danger }]}>{error}</Text>}
      </View>
    );
  }

  return (
    <>
      <View style={styles.fields}>
        {fields.map(renderField)}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={draft.gender ? `${copy.gender}, ${genderLabel}` : copy.gender}
          accessibilityState={{ expanded: genderOpen }}
          onPress={() => setGenderOpen(!genderOpen)}
          style={[styles.field, { backgroundColor: colors.field, borderColor: colors.field }]}
        >
          <Text style={[styles.rowText, { color: draft.gender ? colors.ink : colors.muted }]}>{genderLabel}</Text>
          <Ionicons name={genderOpen ? 'chevron-up' : 'chevron-down'} size={17} color={colors.muted} />
        </Pressable>
        {genderOpen && (
          <View style={[styles.optionList, { borderColor: colors.line }]}>
            {['', ...genders].map((gender, index) => (
              <Pressable
                key={gender}
                accessibilityRole="radio"
                accessibilityState={{ checked: draft.gender === gender }}
                onPress={() => {
                  update('gender', gender);
                  setGenderOpen(false);
                }}
                style={styles.row}
              >
                <Text style={[styles.rowText, { color: colors.ink }]}>{copy.genders[index - 1] ?? copy.gender}</Text>
                {draft.gender === gender && <Ionicons name="checkmark" size={18} color={colors.accent} />}
              </Pressable>
            ))}
          </View>
        )}
        {renderField({ key: 'address', icon: 'location-outline', props: { autoComplete: 'street-address' } })}
      </View>
      <View style={styles.save}>
        <Pressable accessibilityRole="button" onPress={save} style={({ pressed }) => [
          styles.button, { backgroundColor: colors.primary }, pressed && styles.pressed,
        ]}>
          <Text style={[styles.buttonText, { color: '#FFFFFF' }]}>{copy.save}</Text>
        </Pressable>
      </View>
    </>
  );
}
