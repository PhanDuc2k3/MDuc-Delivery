import { Ionicons } from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import { type ReactNode, useEffect, useState } from 'react';
import { Alert, BackHandler, Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { type PreviewShipment, type ShipmentDirection, shipmentStatuses } from '../home/homePreview';
import { colors, styles as homeStyles } from '../home/homeStyles';
import { ShipmentStatusPill } from '../home/ShipmentStatusPill';
import { OrderReceiptScreen } from '../make-order/OrderReceiptScreen';
import { type OrderReceipt } from '../make-order/orderReceipt';
import { BarcodeScannerScreen } from '../tracking/BarcodeScannerScreen';
import { filterMyOrders, type MyOrder, type OrderFilter } from './myOrdersPreview';

const directions = [
  { id: 'sent', label: 'Đơn gửi' },
  { id: 'received', label: 'Đơn nhận' },
] as const;
const filters = [
  { id: 'all', label: 'Tất cả' },
  { id: 'WAITING_PICKUP', label: shipmentStatuses.WAITING_PICKUP.label },
  { id: 'IN_TRANSIT', label: shipmentStatuses.IN_TRANSIT.label },
  { id: 'DELIVERED', label: shipmentStatuses.DELIVERED.label },
] as const;
const statusSummary = {
  WAITING_PICKUP: 'Chờ bàn giao kiện',
  IN_TRANSIT: 'Kiện đang trên đường giao',
  DELIVERED: 'Kiện đã được giao',
};

type Detail = { type: 'scan' } | { type: 'track'; shipment: PreviewShipment } | { type: 'receipt'; receipt: OrderReceipt };

export function MyOrdersScreen({
  orders, direction, filter, onDirectionChange, onFilterChange, onCreateOrder, renderJourney, onExit, tabBar,
}: {
  orders: readonly MyOrder[];
  direction: ShipmentDirection;
  filter: OrderFilter;
  onDirectionChange: (direction: ShipmentDirection) => void;
  onFilterChange: (filter: OrderFilter) => void;
  onCreateOrder: () => void;
  renderJourney: (shipment: PreviewShipment, onBack: () => void) => ReactNode;
  onExit: () => void;
  tabBar: ReactNode;
}) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [detail, setDetail] = useState<Detail>();
  const visible = filterMyOrders(orders, direction, filter, query);
  const otherDirection = direction === 'sent' ? 'received' : 'sent';
  const foundInOtherDirection = !!query.trim()
    && visible.length === 0 && filterMyOrders(orders, otherDirection, 'all', query).length > 0;

  useEffect(() => {
    if (detail) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      onExit();
      return true;
    });
    return () => back.remove();
  }, [detail, onExit]);

  function reset() {
    Keyboard.dismiss();
    setQuery('');
    onFilterChange('all');
  }

  function openTrack(shipment: PreviewShipment) {
    Keyboard.dismiss();
    setFocused(false);
    setDetail({ type: 'track', shipment });
  }

  function showOptions() {
    Keyboard.dismiss();
    Alert.alert('Tùy chọn vận đơn', undefined, [
      { text: 'Đóng', style: 'cancel' },
      { text: 'Xóa bộ lọc', onPress: reset },
      { text: 'Tạo đơn', onPress: onCreateOrder },
    ], { cancelable: true });
  }

  if (detail?.type === 'track') return renderJourney(detail.shipment, () => setDetail(undefined));
  if (detail?.type === 'receipt') return <OrderReceiptScreen receipt={detail.receipt} onBack={() => setDetail(undefined)} />;
  if (detail?.type === 'scan') {
    return <BarcodeScannerScreen shipments={orders.map(({ shipment }) => shipment)} onExit={() => setDetail(undefined)}
      onOpen={(shipment) => {
        onDirectionChange(shipment.direction);
        onFilterChange('all');
        setQuery(shipment.code);
        openTrack(shipment);
      }} />;
  }

  return (
    <SafeAreaView style={homeStyles.screen}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <View style={styles.brand}><Ionicons name="receipt-outline" size={18} color="#FFFFFF" /></View>
        <Text accessibilityRole="header" style={[homeStyles.name, homeStyles.grow]}>Vận đơn của tôi</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Tùy chọn vận đơn" onPress={showOptions} style={styles.iconButton}>
          <Ionicons name="ellipsis-horizontal-circle-outline" size={23} color={colors.ink} />
        </Pressable>
      </View>

      <View style={styles.controls}>
        <View style={[styles.search, focused && styles.searchFocused]}>
          <Ionicons name="search-outline" size={20} color={focused ? colors.accent : colors.muted} />
          <TextInput accessibilityLabel="Tìm mã vận đơn" placeholder="Nhập mã vận đơn"
            placeholderTextColor={colors.muted} autoCapitalize="characters" autoCorrect={false}
            maxLength={64} returnKeyType="search" value={query} onChangeText={setQuery}
            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} style={styles.input} />
          {!!query && (
            <Pressable accessibilityRole="button" accessibilityLabel="Xóa mã đang tìm" onPress={() => setQuery('')} style={styles.iconButton}>
              <Ionicons name="close-circle-outline" size={20} color={colors.muted} />
            </Pressable>
          )}
          <Pressable accessibilityRole="button" accessibilityLabel="Quét mã vận đơn" style={styles.iconButton}
            onPress={() => { Keyboard.dismiss(); setFocused(false); setDetail({ type: 'scan' }); }}>
            <Ionicons name="scan-outline" size={21} color={colors.accent} />
          </Pressable>
        </View>

        <View style={styles.directions}>
          {directions.map(({ id, label }) => (
            <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: direction === id }}
              onPress={() => { Keyboard.dismiss(); onDirectionChange(id); }}
              style={[styles.direction, direction === id && styles.directionActive]}>
              <Text style={[styles.directionText, direction === id && styles.directionTextActive]}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.filters}>
          {filters.map(({ id, label }) => (
            <Pressable key={id} accessibilityRole="button" accessibilityState={{ selected: filter === id }}
              onPress={() => { Keyboard.dismiss(); onFilterChange(id); }}
              style={[styles.filter, filter === id && styles.filterActive]}>
              <Text style={[styles.filterText, filter === id && styles.filterTextActive]}>{label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.orders} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
        {visible.map(({ shipment, receipt }) => (
          <View key={shipment.code} style={styles.card}>
            <Pressable accessibilityRole="button" accessibilityLabel={`Vận đơn ${shipment.code}, ${shipmentStatuses[shipment.status].label}`}
              onPress={() => openTrack(shipment)} style={({ pressed }) => [styles.cardSummary, pressed && styles.pressed]}>
              <View style={styles.orderIcon}>
                <Ionicons name={shipmentStatuses[shipment.status].icon} size={22} color={colors.accent} />
              </View>
              <View style={styles.cardText}>
                <Text style={styles.code}>{shipment.code}</Text>
                <Text style={styles.caption}>{statusSummary[shipment.status]}</Text>
                <ShipmentStatusPill status={shipment.status} />
              </View>
            </Pressable>
            {(receipt || shipment.status !== 'DELIVERED') && (
              <View style={styles.actions}>
                {!!receipt && (
                  <Pressable accessibilityRole="button" accessibilityLabel={`Xem biên nhận vận đơn ${shipment.code}`}
                    onPress={() => { Keyboard.dismiss(); setFocused(false); setDetail({ type: 'receipt', receipt }); }}
                    style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
                    <Text style={styles.actionText}>Xem biên nhận</Text>
                  </Pressable>
                )}
                {shipment.status !== 'DELIVERED' && (
                  <Pressable accessibilityRole="button" accessibilityLabel={`Theo dõi vận đơn ${shipment.code}`}
                    onPress={() => openTrack(shipment)}
                    style={({ pressed }) => [styles.action, styles.trackAction, pressed && styles.pressed]}>
                    <Text style={[styles.actionText, styles.trackText]}>Theo dõi</Text>
                  </Pressable>
                )}
              </View>
            )}
          </View>
        ))}
        {visible.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="file-tray-outline" size={35} color={colors.accent} />
            <Text accessibilityLiveRegion="polite" style={styles.emptyTitle}>Không tìm thấy vận đơn</Text>
            {foundInOtherDirection ? (
              <Pressable accessibilityRole="button" style={styles.emptyAction} onPress={() => {
                Keyboard.dismiss();
                onDirectionChange(otherDirection);
                onFilterChange('all');
              }}>
                <Text style={homeStyles.link}>{otherDirection === 'sent' ? 'Tìm trong Đơn gửi' : 'Tìm trong Đơn nhận'}</Text>
              </Pressable>
            ) : (
              <Pressable accessibilityRole="button" onPress={reset} style={styles.emptyAction}>
                <Text style={homeStyles.link}>Xóa bộ lọc</Text>
              </Pressable>
            )}
          </View>
        )}
      </ScrollView>
      {tabBar}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { ...homeStyles.header, minHeight: 62, gap: 10, paddingVertical: 5 },
  brand: { width: 32, height: 32, borderRadius: 10, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  controls: { width: '100%', maxWidth: 540, alignSelf: 'center', paddingHorizontal: 20, gap: 5, paddingBottom: 10 },
  search: { minHeight: 49, borderRadius: 14, borderWidth: 1, borderColor: colors.field, flexDirection: 'row', alignItems: 'center', paddingLeft: 12, gap: 5, backgroundColor: colors.field },
  searchFocused: { borderColor: colors.accent, backgroundColor: colors.mint },
  input: { flex: 1, minHeight: 46, fontSize: 14, color: colors.ink },
  directions: { flexDirection: 'row' },
  direction: { flex: 1, minHeight: 48, paddingVertical: 8, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: colors.line },
  directionActive: { borderBottomColor: colors.accent },
  directionText: { color: colors.muted, fontWeight: '700', fontSize: 15 },
  directionTextActive: { color: colors.accent },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingTop: 7 },
  filter: { minHeight: 44, flexGrow: 1, paddingVertical: 5, paddingHorizontal: 9, borderRadius: 22, borderWidth: 1, borderColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  filterActive: { backgroundColor: colors.accent },
  filterText: { color: colors.accent, fontSize: 12, fontWeight: '800' },
  filterTextActive: { color: '#FFFFFF' },
  orders: { ...homeStyles.content, paddingTop: 4, gap: 10 },
  card: { borderWidth: 1, borderColor: colors.line, backgroundColor: '#FCFEFD', borderRadius: 18, padding: 10, gap: 7 },
  cardSummary: { minHeight: 59, flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 12, padding: 4 },
  orderIcon: { width: 54, height: 54, borderRadius: 17, backgroundColor: colors.mint, justifyContent: 'center', alignItems: 'center' },
  cardText: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 8, rowGap: 2 },
  code: { width: '100%', color: colors.ink, fontSize: 15, fontWeight: '800' },
  caption: { color: colors.muted, fontSize: 12, flexShrink: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 9 },
  action: { flex: 1, minWidth: 105, minHeight: 44, borderRadius: 23, borderWidth: 1, borderColor: colors.accent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10, paddingVertical: 6 },
  trackAction: { backgroundColor: colors.accent },
  actionText: { color: colors.accent, fontSize: 13, fontWeight: '800', textAlign: 'center' },
  trackText: { color: '#FFFFFF' },
  pressed: { opacity: 0.7 },
  empty: { alignItems: 'center', gap: 10, paddingVertical: 32 },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: colors.ink, textAlign: 'center' },
  emptyAction: { minHeight: 44, justifyContent: 'center' },
});
