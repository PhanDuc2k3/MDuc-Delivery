import { Ionicons } from '@react-native-vector-icons/ionicons';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthButton, AuthField, AuthMessage, authColors } from '../auth/AuthLayout';
import { setupStyles } from './setupStyles';

export type ProfileDraft = {
  fullName: string;
  nickname: string;
  birthDate: string;
  email: string;
  phone: string;
  gender: string;
  avatar: string;
};

const genderOptions = ['Nam', 'Nữ', 'Khác', 'Không muốn cung cấp'];

export function ProfileStep({
  profile,
  onChange,
  onContinue,
}: {
  profile: ProfileDraft;
  onChange: (patch: Partial<ProfileDraft>) => void;
  onContinue: () => void;
}) {
  const [attempted, setAttempted] = useState(false);
  const [genderOpen, setGenderOpen] = useState(false);
  const [picking, setPicking] = useState(false);
  const [photoError, setPhotoError] = useState(false);
  const nameError = profile.fullName.trim() ? undefined : 'Nhập họ và tên.';
  const email = profile.email.trim();
  const emailError = email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ? 'Nhập email hợp lệ.'
    : undefined;
  const dateError = profile.birthDate && !isValidBirthDate(profile.birthDate)
    ? 'Nhập ngày sinh hợp lệ theo định dạng ngày/tháng/năm.'
    : undefined;

  function update(field: keyof ProfileDraft, value: string) {
    onChange({ [field]: value });
  }

  async function choosePhoto() {
    if (picking) return;
    setPicking(true);
    setPhotoError(false);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });
      if (!result.canceled) update('avatar', result.assets[0].uri);
    } catch {
      setPhotoError(true);
    } finally {
      setPicking(false);
    }
  }

  function submit() {
    setAttempted(true);
    if (!nameError && !emailError && !dateError) onContinue();
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Chọn ảnh đại diện"
        disabled={picking}
        onPress={choosePhoto}
        style={styles.avatarButton}
      >
        {profile.avatar
          ? <Image source={{ uri: profile.avatar }} style={styles.avatar} />
          : <Ionicons name="person" size={54} color="#A4C4BC" />}
        <View style={styles.editBadge}>
          <Ionicons name="pencil" size={16} color="#FFFFFF" />
        </View>
      </Pressable>
      {photoError && <AuthMessage>Chưa mở được thư viện ảnh. Bạn có thể thử lại hoặc tiếp tục.</AuthMessage>}
      <View style={styles.fields}>
        <AuthField label="Họ và tên" showLabel={false} icon="person-outline" placeholder="Họ và tên" autoComplete="name"
          value={profile.fullName} onChangeText={(value) => update('fullName', value)}
          error={attempted ? nameError : undefined} />
        <AuthField label="Tên hiển thị" showLabel={false} icon="id-card-outline" placeholder="Tên hiển thị (không bắt buộc)"
          value={profile.nickname} onChangeText={(value) => update('nickname', value)} />
        <AuthField label="Ngày sinh" showLabel={false} icon="calendar-outline" placeholder="Ngày sinh · DD/MM/YYYY"
          keyboardType="number-pad" value={profile.birthDate} onChangeText={(value) => update('birthDate', formatBirthDate(value))}
          error={attempted ? dateError : undefined} />
        <AuthField label="Email" showLabel={false} icon="mail-outline" placeholder="Email" keyboardType="email-address"
          autoCapitalize="none" autoComplete="email" value={profile.email} onChangeText={(value) => update('email', value)}
          error={attempted ? emailError : undefined} />
        <AuthField label="Số điện thoại" showLabel={false} icon="call-outline" placeholder="Số điện thoại" keyboardType="phone-pad"
          autoComplete="tel" value={profile.phone} onChangeText={(value) => update('phone', value)} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={profile.gender ? `Giới tính: ${profile.gender}` : 'Chọn giới tính'}
          accessibilityState={{ expanded: genderOpen }}
          onPress={() => setGenderOpen((value) => !value)}
          style={styles.select}
        >
          <Ionicons name="people-outline" size={20} color={authColors.muted} />
          <Text style={[styles.selectValue, profile.gender && styles.selectedText]}>{profile.gender || 'Giới tính (không bắt buộc)'}</Text>
          <Ionicons name={genderOpen ? 'chevron-up' : 'chevron-down'} size={17} color={authColors.muted} />
        </Pressable>
        {genderOpen && (
          <View style={styles.optionList}>
            {genderOptions.map((gender) => (
              <Pressable
                key={gender}
                accessibilityRole="radio"
                accessibilityState={{ checked: profile.gender === gender }}
                onPress={() => {
                  update('gender', gender);
                  setGenderOpen(false);
                }}
                style={styles.option}
              >
                <Text style={styles.optionText}>{gender}</Text>
                {profile.gender === gender && <Ionicons name="checkmark" size={20} color={authColors.accent} />}
              </Pressable>
            ))}
          </View>
        )}
      </View>
      <View style={setupStyles.footer}>
        <AuthButton label="Tiếp tục" onPress={submit} />
      </View>
    </>
  );
}

function formatBirthDate(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/');
}

function isValidBirthDate(value: string) {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return false;
  const [day, month, year] = value.split('/').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getDate() === day && date.getMonth() === month - 1 && date.getFullYear() === year && date <= new Date();
}

const styles = StyleSheet.create({
  avatarButton: { alignSelf: 'center', width: 112, height: 112, borderRadius: 56, backgroundColor: '#EAF4F1', alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 112, height: 112, borderRadius: 56 },
  editBadge: { position: 'absolute', right: 1, bottom: 0, width: 30, height: 30, borderRadius: 9, backgroundColor: authColors.accent, borderWidth: 2, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  fields: { gap: 11 },
  select: { minHeight: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 10, borderRadius: 14, backgroundColor: authColors.field },
  selectValue: { flex: 1, color: authColors.muted, fontSize: 15 },
  selectedText: { color: authColors.ink },
  optionList: { borderWidth: 1, borderColor: authColors.border, borderRadius: 14, paddingHorizontal: 12 },
  option: { minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  optionText: { color: authColors.ink, fontSize: 15 },
});
