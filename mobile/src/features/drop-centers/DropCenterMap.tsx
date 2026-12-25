import { Ionicons } from '@react-native-vector-icons/ionicons';
import { memo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../home/homeStyles';
import { type DropCenter, dropCenters, getCenterPoint, getRoute, majorStreets, type MapPoint, previewLocation, sideStreets } from './dropCentersPreview';

type Size = { width: number; height: number };

function position([x, y]: MapPoint): { left: `${number}%`; top: `${number}%` } {
  return { left: `${x}%`, top: `${y}%` };
}

function MapPath({ points, size, color, thickness }: { points: readonly MapPoint[]; size: Size; color: string; thickness: number }) {
  return points.slice(1).map(([endX, endY], index) => {
    const [startX, startY] = points[index];
    const dx = (endX - startX) * size.width / 100;
    const dy = (endY - startY) * size.height / 100;
    const width = Math.hypot(dx, dy) + thickness;

    return (
      <View key={index} style={[styles.segment, {
        backgroundColor: color, height: thickness, width,
        left: (startX + endX) * size.width / 200 - width / 2,
        top: (startY + endY) * size.height / 200 - thickness / 2,
        transform: [{ rotate: `${Math.atan2(dy, dx)}rad` }],
      }]} />
    );
  });
}

const Streets = memo(function Streets({ size }: { size: Size }) {
  return (
    <View pointerEvents="none" importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
      <View style={[styles.park, styles.northPark]} />
      <View style={[styles.park, styles.southPark]} />
      <View style={styles.river} />
      {sideStreets.map((points, index) => <MapPath key={index} points={points} size={size} color="#F8FCFB" thickness={3} />)}
      {majorStreets.map((points, index) => <MapPath key={index} points={points} size={size} color="#FFFFFF" thickness={9} />)}
      <View style={[styles.roundabout, position([13, 12])]} />
      <View style={[styles.roundabout, position([60, 92])]} />
    </View>
  );
});

function navigationPosition(route: readonly MapPoint[], progress: number, size: Size) {
  const segments = route.slice(1).map(([x, y], index) => {
    const [startX, startY] = route[index];
    const dx = (x - startX) * size.width / 100;
    const dy = (y - startY) * size.height / 100;
    return { startX, startY, x, y, distance: Math.hypot(dx, dy), angle: Math.atan2(dy, dx) + Math.PI / 4 };
  });
  let remaining = segments.reduce((total, segment) => total + segment.distance, 0) * progress;

  for (const segment of segments) {
    if (segment.distance && remaining <= segment.distance) {
      const fraction = remaining / segment.distance;
      return {
        point: [segment.startX + (segment.x - segment.startX) * fraction, segment.startY + (segment.y - segment.startY) * fraction] as const,
        angle: segment.angle,
      };
    }
    remaining -= segment.distance;
  }

  return { point: route[route.length - 1], angle: segments[segments.length - 1].angle };
}

export function DropCenterMap({ avatar, selected, showRoute, progress, coveredHeight, onSelect }: {
  avatar?: string;
  selected?: DropCenter;
  showRoute: boolean;
  progress: number | null;
  coveredHeight: number;
  onSelect?: (center: DropCenter) => void;
}) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const route = selected && showRoute ? getRoute(selected) : null;
  const navigation = route && progress !== null && size.width ? navigationPosition(route, progress, size) : null;
  const selectedPoint = selected ? getCenterPoint(selected) : null;
  const offset = selectedPoint && coveredHeight && size.height
    ? Math.min(0, size.height * (1 - selectedPoint[1] / 100) - coveredHeight - 32)
    : 0;

  return (
    <View style={styles.map} onLayout={({ nativeEvent }) => setSize(nativeEvent.layout)}>
      <View style={[StyleSheet.absoluteFill, { transform: [{ translateY: offset }] }]}>
        {!!size.width && <Streets size={size} />}
        {route && !!size.width && (
          <View pointerEvents="none" importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
            <MapPath points={route} size={size} color="#FFFFFF" thickness={9} />
            <MapPath points={route} size={size} color="#0A9E86" thickness={5} />
          </View>
        )}

        {dropCenters.map((center) => {
          const active = selected?.id === center.id;
          const markerStyle = [styles.marker, position(getCenterPoint(center)), active && styles.markerSelected];
          const icon = <View style={[styles.pin, active && styles.activePin]}><Ionicons name="cube" color="#FFFFFF" size={14} /></View>;
          return onSelect ? (
            <Pressable
              key={center.id}
              accessibilityRole="button"
              accessibilityLabel={`${center.name}, ${center.distance}`}
              accessibilityState={{ selected: active }}
              onPress={() => onSelect(center)}
              style={({ pressed }) => [...markerStyle, pressed && styles.markerPressed]}
            >{icon}</Pressable>
          ) : <View key={center.id} pointerEvents="none" importantForAccessibility="no-hide-descendants" style={markerStyle}>{icon}</View>;
        })}

        {selected && selectedPoint && !showRoute && !!size.width && (
          <View pointerEvents="none" importantForAccessibility="no-hide-descendants" style={[styles.pinLabel, {
            left: Math.max(8, Math.min(size.width - 188, selectedPoint[0] * size.width / 100 - 90)),
            top: Math.max(4 - offset, selectedPoint[1] * size.height / 100 - 60),
          }]}>
            <Ionicons name="location" color="#FFFFFF" size={15} />
            <Text numberOfLines={1} style={styles.pinText}>{selected.name}</Text>
          </View>
        )}

        <View pointerEvents="none" importantForAccessibility="no-hide-descendants" style={[styles.userHalo, position(navigation?.point ?? previewLocation), navigation && styles.navigationHalo]}>
          {navigation ? (
            <View style={styles.navigationPin}>
              <Ionicons name={progress === 1 ? 'checkmark' : 'navigate'} color="#FFFFFF" size={21} style={progress !== 1 && { transform: [{ rotate: `${navigation.angle}rad` }] }} />
            </View>
          ) : (
            <View style={styles.userPin}>
              {avatar ? <Image source={{ uri: avatar }} style={styles.avatar} /> : <Ionicons name="person" color={colors.accent} size={23} />}
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1, overflow: 'hidden', backgroundColor: '#E3F3EE' },
  park: { position: 'absolute', borderRadius: 14, backgroundColor: '#D5ECE2', transform: [{ rotate: '-23deg' }] },
  northPark: { top: '24%', left: '8%', width: '25%', height: '12%' },
  southPark: { top: '75%', left: '34%', width: '33%', height: '12%' },
  river: { position: 'absolute', right: '-11%', top: '-10%', width: '20%', height: '130%', borderRadius: 50, backgroundColor: '#D0EAE9', transform: [{ rotate: '-8deg' }] },
  segment: { position: 'absolute', borderRadius: 10 },
  roundabout: { position: 'absolute', width: 39, height: 39, marginLeft: -19.5, marginTop: -19.5, borderRadius: 20, borderColor: '#FFFFFF', borderWidth: 7, backgroundColor: '#E3F3EE' },
  marker: { position: 'absolute', width: 46, height: 46, marginLeft: -23, marginTop: -23, alignItems: 'center', justifyContent: 'center', borderRadius: 24, backgroundColor: '#42BDA649' },
  markerSelected: { backgroundColor: '#33AD9875' },
  markerPressed: { backgroundColor: '#33AD989C' },
  pin: { width: 29, height: 29, borderRadius: 15, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#E9FAF5', backgroundColor: '#087F6B' },
  activePin: { backgroundColor: '#065C4D' },
  pinLabel: { position: 'absolute', zIndex: 1, flexDirection: 'row', alignItems: 'center', gap: 4, maxWidth: 180, paddingVertical: 7, paddingHorizontal: 9, borderRadius: 18, backgroundColor: '#087565' },
  pinText: { flexShrink: 1, color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  userHalo: { position: 'absolute', height: 88, width: 88, marginLeft: -44, marginTop: -44, borderRadius: 44, backgroundColor: '#35BAA43D', alignItems: 'center', justifyContent: 'center' },
  userPin: { width: 45, height: 45, borderRadius: 23, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', borderColor: '#FFFFFF', borderWidth: 2, backgroundColor: colors.mint },
  avatar: { width: '100%', height: '100%' },
  navigationHalo: { width: 50, height: 50, marginLeft: -25, marginTop: -25, borderRadius: 25, backgroundColor: '#F2AD4560' },
  navigationPin: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 17, borderWidth: 2, borderColor: '#FFFFFF', backgroundColor: '#AF5E0E' },
});
