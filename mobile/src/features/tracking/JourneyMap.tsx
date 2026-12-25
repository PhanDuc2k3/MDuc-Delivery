import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { type ShipmentStatus } from '../home/homePreview';
import { colors } from '../home/homeStyles';

const roads = [
  [-12, 11, 126, -11, 10], [-12, 28, 125, 17, 7], [-14, 52, 104, -23, 10],
  [-18, 61, 140, 13, 12], [-7, 84, 121, -11, 9], [0, 46, 104, 65, 10],
  [-25, 58, 106, 70, 7], [14, 53, 105, 76, 8], [33, 34, 114, 105, 11],
  [46, 38, 112, 112, 8], [52, 19, 99, 132, 8], [43, 64, 114, 124, 8],
  [-6, 94, 128, 28, 9],
];
const path = [[26, 24], [30, 36], [43, 33], [49, 55], [66, 49], [72, 70], [83, 67]];
const pickup = path[0];
const delivery = path[path.length - 1];

function percent(value: number): `${number}%` {
  return `${value}%`;
}

export function JourneyMap({ status }: { status: ShipmentStatus }) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const courier = status === 'WAITING_PICKUP' ? pickup : status === 'DELIVERED' ? delivery : path[3];

  return (
    <View
      accessible
      accessibilityLabel="Bản đồ minh họa tuyến từ điểm lấy đến điểm giao"
      onLayout={({ nativeEvent }) => setSize(nativeEvent.layout)}
      style={styles.map}
    >
      <View importantForAccessibility="no-hide-descendants" pointerEvents="none" style={StyleSheet.absoluteFill}>
        <View style={styles.park} />
        <View style={styles.water} />
        {roads.map(([left, top, width, angle, height]) => (
          <View key={`${left}-${top}`} style={[styles.road, { left: percent(left), top: percent(top), width: percent(width), height, transform: [{ rotate: `${angle}deg` }] }]} />
        ))}
        {path.slice(1).map(([endX, endY], index) => {
          const [startX, startY] = path[index];
          const dx = (endX - startX) * size.width / 100;
          const dy = (endY - startY) * size.height / 100;
          const width = Math.hypot(dx, dy) + 2;
          return <View key={index} style={[styles.route, {
            left: (startX + endX) * size.width / 200 - width / 2,
            top: (startY + endY) * size.height / 200 - 2,
            width,
            transform: [{ rotate: `${Math.atan2(dy, dx)}rad` }],
          }]} />;
        })}
        <View style={[styles.marker, { left: percent(pickup[0]), top: percent(pickup[1]) }]}>
          <Ionicons name="cube" color="#FFFFFF" size={15} />
        </View>
        <View style={[styles.marker, styles.destination, { left: percent(delivery[0]), top: percent(delivery[1]) }]}>
          <Ionicons name="flag" color="#FFFFFF" size={15} />
        </View>
        <View style={[styles.marker, styles.courier, { left: percent(courier[0]), top: percent(courier[1]) }]}>
          <Ionicons name={status === 'DELIVERED' ? 'checkmark' : status === 'WAITING_PICKUP' ? 'cube' : 'navigate'} color="#FFFFFF" size={17} />
        </View>
      </View>
      <Text style={styles.label}>Bản đồ minh họa</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  map: { height: 326, backgroundColor: '#E1F0EB', overflow: 'hidden' },
  park: { position: 'absolute', left: '8%', top: '9%', width: '32%', height: '32%', borderRadius: 25, backgroundColor: '#CDE6D8', transform: [{ rotate: '-15deg' }] },
  water: { position: 'absolute', right: '-14%', top: '-12%', width: '34%', height: '138%', borderRadius: 45, backgroundColor: '#C6E6E8', transform: [{ rotate: '24deg' }] },
  road: { position: 'absolute', backgroundColor: '#FFFFFF', borderRadius: 7 },
  route: { position: 'absolute', height: 4, borderRadius: 3, backgroundColor: '#079781' },
  marker: { position: 'absolute', width: 29, height: 29, borderRadius: 16, transform: [{ translateX: -14.5 }, { translateY: -14.5 }], backgroundColor: '#087565', borderWidth: 2, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  destination: { backgroundColor: '#A65C17' },
  courier: { width: 37, height: 37, borderRadius: 20, transform: [{ translateX: -18.5 }, { translateY: -18.5 }], borderWidth: 3, borderColor: '#C9F2E7', backgroundColor: '#087565', elevation: 3 },
  label: { position: 'absolute', left: 15, bottom: 35, backgroundColor: '#FFFFFF', color: colors.muted, fontSize: 11, fontWeight: '700', paddingVertical: 5, paddingHorizontal: 9, borderRadius: 11, overflow: 'hidden' },
});
