import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiError, apiRequest } from '../../api/client';
import { useSession } from '../auth/session';

type Shipment = {
  id: string;
  trackingCode: string;
  shopName: string;
  handoverMethod: 'SHOP_PICKUP' | 'POINT_DROPOFF';
  status: 'WAITING_PICKUP' | 'IN_TRANSIT' | 'DELIVERED';
  pickupAddress: string;
  deliveryAddress: string;
};

const statusLabels = {
  WAITING_PICKUP: 'Chờ lấy hàng',
  IN_TRANSIT: 'Đơn vị vận chuyển đã nhận hàng',
  DELIVERED: 'Đã giao',
};

type ShipmentList = { loading: true } | { loading: false; shipments: Shipment[] } | { loading: false; error: string };

export function ShipmentsScreen({ session }: { session: { accessToken: string; staff: { displayName: string } } }) {
  const { signOut } = useSession();
  const [attempt, setAttempt] = useState(0);
  const [list, setList] = useState<ShipmentList>({ loading: true });

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const shipments = await apiRequest<Shipment[]>('/shipments', {
          headers: { Authorization: `Bearer ${session.accessToken}` },
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setList({ loading: false, shipments });
        }
      } catch (failure) {
        if (controller.signal.aborted) {
          return;
        }
        if (failure instanceof ApiError && failure.status === 401) {
          signOut();
          return;
        }
        const message = failure instanceof ApiError
          ? 'Không tải được danh sách vận đơn.'
          : failure instanceof Error ? failure.message : 'Có lỗi khi tải danh sách.';
        setList({ loading: false, error: message });
      }
    }

    void load();
    return () => controller.abort();
  }, [attempt, session.accessToken, signOut]);

  function refresh() {
    setList({ loading: true });
    setAttempt((count) => count + 1);
  }

  return (
    <SafeAreaView style={styles.page}>
      <View style={styles.header}>
        <View style={styles.heading}>
          <Text style={styles.staff}>{session.staff.displayName}</Text>
          <Text accessibilityRole="header" style={styles.title}>Vận đơn</Text>
        </View>
        <Pressable accessibilityRole="button" onPress={signOut} style={styles.secondaryButton}>
          <Text style={styles.buttonText}>Đăng xuất</Text>
        </Pressable>
      </View>

      {list.loading ? <ActivityIndicator accessibilityLabel="Đang tải vận đơn" color="#185c42" style={styles.notice} /> :
        'error' in list ? (
          <View style={styles.notice}>
            <Text accessibilityLiveRegion="polite" style={styles.muted}>{list.error}</Text>
            <Pressable accessibilityRole="button" onPress={refresh} style={styles.secondaryButton}>
              <Text style={styles.buttonText}>Thử lại</Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={list.shipments}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            onRefresh={refresh}
            refreshing={false}
            ListEmptyComponent={<Text style={styles.muted}>Chưa có vận đơn trong địa bàn của bạn.</Text>}
            renderItem={({ item }) => <ShipmentCard shipment={item} />}
          />
        )}
    </SafeAreaView>
  );
}

function ShipmentCard({ shipment }: { shipment: Shipment }) {
  return (
    <View style={styles.card}>
      <Text style={styles.tracking}>{shipment.trackingCode}</Text>
      <Text style={styles.status}>{statusLabels[shipment.status]}</Text>
      <Text style={styles.shop}>{shipment.shopName}</Text>
      <Text style={styles.muted}>
        {shipment.handoverMethod === 'SHOP_PICKUP' ? 'Lấy hàng tại shop' : 'Nhận tại điểm tiếp nhận'}
      </Text>
      <View style={styles.addresses}>
        <Text style={styles.label}>Điểm bàn giao</Text>
        <Text style={styles.address}>{shipment.pickupAddress}</Text>
        <Text style={styles.label}>Điểm giao</Text>
        <Text style={styles.address}>{shipment.deliveryAddress}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#f4f7f5' },
  header: { padding: 20, flexDirection: 'row', gap: 12, alignItems: 'center' },
  heading: { flex: 1, gap: 5 },
  staff: { color: '#426653', fontSize: 14 },
  title: { color: '#14271e', fontSize: 32, fontWeight: '700' },
  secondaryButton: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center',
    paddingHorizontal: 12, backgroundColor: '#e2eee6', borderRadius: 8 },
  buttonText: { color: '#185c42', fontWeight: '700' },
  notice: { margin: 20, gap: 12 },
  list: { paddingHorizontal: 20, paddingBottom: 24, gap: 12 },
  card: { backgroundColor: '#fff', borderColor: '#cfddd4', borderWidth: 1, borderRadius: 14, padding: 16, gap: 8 },
  tracking: { fontSize: 19, fontWeight: '700', color: '#14271e' },
  status: { alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 5, overflow: 'hidden',
    borderRadius: 6, backgroundColor: '#e2eee6', color: '#185c42', fontWeight: '600' },
  shop: { fontSize: 17, fontWeight: '600', color: '#14271e' },
  muted: { color: '#395346', fontSize: 14, lineHeight: 20 },
  addresses: { borderTopColor: '#e1ebe4', borderTopWidth: 1, paddingTop: 10, marginTop: 4, gap: 5 },
  label: { fontWeight: '600', color: '#273e32' },
  address: { color: '#273e32', fontSize: 15, lineHeight: 20 },
});
