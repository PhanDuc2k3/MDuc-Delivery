import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthButton, AuthField, authColors } from '../auth/AuthLayout';
import { setupStyles } from './setupStyles';

export type MapPoint = { x: number; y: number };

const roads = [
  { x: -10, y: 8, width: 125, angle: -17, size: 9 },
  { x: -3, y: 24, width: 115, angle: 21, size: 12 },
  { x: -12, y: 49, width: 130, angle: -19, size: 12 },
  { x: -20, y: 70, width: 135, angle: 17, size: 15 },
  { x: -12, y: 86, width: 140, angle: -15, size: 8 },
  { x: -20, y: 25, width: 110, angle: 70, size: 8 },
  { x: -20, y: 56, width: 130, angle: 72, size: 14 },
  { x: 16, y: 45, width: 120, angle: 103, size: 11 },
  { x: 36, y: 62, width: 96, angle: 56, size: 8 },
  { x: 30, y: 16, width: 100, angle: 58, size: 8 },
];

function percent(value: number): `${number}%` {
  return `${value}%`;
}

export function AddressStep({
  address,
  point,
  avatar,
  onAddressChange,
  onPointChange,
  onContinue,
}: {
  address: string;
  point: MapPoint;
  avatar: string;
  onAddressChange: (address: string) => void;
  onPointChange: (point: MapPoint) => void;
  onContinue: () => void;
}) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [attempted, setAttempted] = useState(false);
  const error = attempted && !address.trim() ? 'Nhập địa chỉ trước khi tiếp tục.' : undefined;

  function submit() {
    setAttempted(true);
    if (address.trim()) onContinue();
  }

  return (
    <>
      <View style={styles.searchCard}>
        <View style={styles.location}>
          <Ionicons name="location" size={21} color={authColors.accent} />
          <Text style={styles.locationLabel}>Địa chỉ của bạn</Text>
        </View>
        <AuthField
          label="Địa chỉ"
          showLabel={false}
          icon="search-outline"
          placeholder="Số nhà, đường, phường/xã"
          value={address}
          onChangeText={onAddressChange}
          returnKeyType="done"
          onSubmitEditing={submit}
          error={error}
        />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Sơ đồ minh họa. Chạm để đặt ghim."
        onLayout={({ nativeEvent }) => setSize(nativeEvent.layout)}
        onPress={({ nativeEvent }) => {
          if (!size.width || !size.height) return;
          onPointChange({
            x: Math.min(0.93, Math.max(0.07, nativeEvent.locationX / size.width)),
            y: Math.min(0.94, Math.max(0.18, nativeEvent.locationY / size.height)),
          });
        }}
        style={styles.map}
      >
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <View style={styles.park} />
          <View style={styles.water} />
          {roads.map(({ x, y, width, angle, size: roadHeight }, index) => (
            <View key={index} style={[
              styles.road,
              { left: percent(x), top: percent(y), width: percent(width), height: roadHeight, transform: [{ rotate: `${angle}deg` }] },
            ]} />
          ))}
          <View style={[styles.pin, { left: percent(point.x * 100), top: percent(point.y * 100) }]}>
            <View style={styles.pinTail} />
            <View style={styles.pinHead}>
              {avatar
                ? <Image source={{ uri: avatar }} style={styles.pinAvatar} />
                : <Ionicons name="person" size={19} color="#FFFFFF" />}
            </View>
          </View>
          <Text style={styles.mapLabel}>Bản đồ minh họa</Text>
        </View>
      </Pressable>
      <Text style={setupStyles.instructions}>Chạm vào sơ đồ để đổi vị trí ghim.</Text>
      <View style={setupStyles.footer}>
        <AuthButton label="Tiếp tục" onPress={submit} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  searchCard: { borderRadius: 17, borderColor: authColors.border, borderWidth: 1, padding: 12, gap: 8 },
  location: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  locationLabel: { color: authColors.ink, fontWeight: '700', fontSize: 15 },
  map: { flexGrow: 1, minHeight: 260, borderRadius: 22, overflow: 'hidden', backgroundColor: '#E6F4F0' },
  park: { position: 'absolute', left: '13%', top: '18%', width: '25%', height: '23%', backgroundColor: '#CFE8DC', transform: [{ rotate: '-20deg' }] },
  water: { position: 'absolute', right: '-12%', top: '24%', width: '34%', height: '100%', borderRadius: 35, backgroundColor: '#C9E7E9', transform: [{ rotate: '21deg' }] },
  road: { position: 'absolute', borderRadius: 9, backgroundColor: '#FFFFFF' },
  pin: { position: 'absolute', width: 42, height: 46, transform: [{ translateX: -21 }, { translateY: -42 }] },
  pinTail: { position: 'absolute', left: 13, top: 26, width: 16, height: 16, transform: [{ rotate: '45deg' }], borderRadius: 3, backgroundColor: authColors.accent },
  pinHead: { width: 42, height: 42, borderRadius: 21, borderWidth: 2, borderColor: '#FFFFFF', backgroundColor: authColors.accent, alignItems: 'center', justifyContent: 'center' },
  pinAvatar: { width: 30, height: 30, borderRadius: 15 },
  mapLabel: { position: 'absolute', left: 12, bottom: 12, borderRadius: 6, color: authColors.muted, backgroundColor: '#FFFFFF', paddingHorizontal: 8, paddingVertical: 4, fontSize: 11 },
});
