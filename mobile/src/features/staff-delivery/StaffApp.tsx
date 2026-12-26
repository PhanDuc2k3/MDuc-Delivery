import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthButton, AuthField, AuthHeading, AuthLayout, AuthLink, AuthMessage, authColors } from '../auth/AuthLayout';
import { PasswordField } from '../auth/PasswordField';
import {
  createStaffApi, StaffApiError, staffErrorMessage, type Contact, type Session, type ShipmentAction,
  type ShipmentDetail, type ShipmentFilter, type ShipmentPage, type ShipmentStatus, type StaffApi,
} from './staffApi';

const statusLabels: Record<ShipmentStatus, string> = {
  WAITING_PICKUP: 'Chờ lấy hàng',
  IN_TRANSIT: 'Đơn vị vận chuyển đã nhận hàng',
  DELIVERED: 'Đã giao',
  PREPARATION_RESUMED: 'Shop đang chuẩn bị lại',
};

const filters: { value: ShipmentFilter; label: string }[] = [
  { value: '', label: 'Tất cả' },
  { value: 'WAITING_PICKUP', label: 'Chờ lấy hàng' },
  { value: 'IN_TRANSIT', label: 'Đã nhận hàng' },
  { value: 'DELIVERED', label: 'Đã giao' },
];

const historyLabels: Record<string, string> = {
  'OrderReadyForShipment.v1': 'Shop báo sẵn sàng',
  'OrderPreparationResumed.v1': 'Shop rút yêu cầu bàn giao',
  PICKED_UP: statusLabels.IN_TRANSIT,
  DELIVERED: statusLabels.DELIVERED,
  DELIVERY_FAILED: 'Giao không thành công',
  PREPARATION_CONFLICT: 'Cần đối chiếu bàn giao',
};

export function StaffApp({ baseUrl }: { baseUrl: string }) {
  const api = useMemo(() => createStaffApi(baseUrl), [baseUrl]);
  const [session, setSession] = useState<Session>();
  const [notice, setNotice] = useState<string>();
  const signOut = useCallback(() => {
    setNotice(undefined);
    setSession(undefined);
  }, []);
  const expire = useCallback(() => {
    setNotice('Phiên đã hết hạn. Vui lòng đăng nhập lại.');
    setSession(undefined);
  }, []);

  return session
    ? <StaffWorkspace api={api} session={session} onSignOut={signOut} onExpired={expire} />
    : <StaffLogin api={api} notice={notice} onLogin={setSession} />;
}

function StaffLogin({ api, notice, onLogin }: { api: StaffApi; notice?: string; onLogin: (session: Session) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);

  async function submit() {
    if (pending.current) return;
    if (!email.trim() || !password) {
      setError('Nhập email nội bộ và mật khẩu.');
      return;
    }
    pending.current = true;
    setBusy(true);
    setError(undefined);
    Keyboard.dismiss();
    try {
      onLogin(await api.login(email.trim(), password));
    } catch (cause) {
      setError(staffErrorMessage(cause, true));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <AuthLayout>
      <AuthHeading title="Đăng nhập nhân viên" />
      {notice && <AuthMessage>{notice}</AuthMessage>}
      <View style={styles.section}>
        <AuthField label="Email nội bộ" icon="mail" value={email} onChangeText={setEmail}
          autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="username" />
        <PasswordField label="Mật khẩu" value={password} onChangeText={setPassword}
          autoComplete="current-password" returnKeyType="go" onSubmitEditing={submit} />
        <AuthButton label={busy ? 'Đang đăng nhập' : 'Đăng nhập'} onPress={submit} disabled={busy} />
        {error && <AuthMessage>{error}</AuthMessage>}
      </View>
    </AuthLayout>
  );
}

type StaffProps = { api: StaffApi; session: Session; onExpired: () => void };

function useStaffData<T>(load: () => Promise<T>, onExpired: () => void) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision((value) => value + 1), []);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError(undefined);
    load().then((result) => {
      if (current) setData(result);
    }).catch((cause: unknown) => {
      if (!current) return;
      if (cause instanceof StaffApiError && cause.status === 401) onExpired();
      else {
        setData(undefined);
        setError(staffErrorMessage(cause));
      }
    }).finally(() => {
      if (current) setLoading(false);
    });
    return () => { current = false; };
  }, [load, onExpired, revision]);

  return { data, error, loading, refresh };
}

function StaffWorkspace({ api, session, onExpired, onSignOut }: StaffProps & { onSignOut: () => void }) {
  const [selection, setSelection] = useState<number>();
  const [filter, setFilter] = useState<ShipmentFilter>('');
  const close = useCallback(() => setSelection(undefined), []);
  return selection === undefined
    ? <StaffList api={api} session={session} onExpired={onExpired} onSignOut={onSignOut}
        filter={filter} onFilter={setFilter} onOpen={setSelection} />
    : <StaffDetail api={api} session={session} onExpired={onExpired} id={selection} onClose={close} />;
}

function StaffList({ api, session, onExpired, onSignOut, filter, onFilter, onOpen }: StaffProps & {
  onSignOut: () => void;
  filter: ShipmentFilter;
  onFilter: (filter: ShipmentFilter) => void;
  onOpen: (id: number) => void;
}) {
  const [page, setPage] = useState(0);
  const load = useCallback(() => api.list(session.accessToken, filter, page), [api, session, filter, page]);
  const { data, error, loading, refresh } = useStaffData<ShipmentPage>(load, onExpired);

  return (
    <AuthLayout>
      <AuthHeading title="Vận đơn" description={session.staff.email} />
      <View style={styles.toolbar}>
        <AuthLink label="Làm mới danh sách" onPress={refresh} />
        <AuthLink label="Đăng xuất" onPress={onSignOut} />
      </View>
      <View style={styles.toolbar}>
        {filters.map((item) => (
          <Pressable key={item.value} accessibilityRole="button" accessibilityLabel={item.label}
            accessibilityState={{ selected: filter === item.value }}
            onPress={() => { setPage(0); onFilter(item.value); }}
            style={[styles.filter, filter === item.value && styles.selected]}>
            <Text style={styles.title}>{item.label}</Text>
          </Pressable>
        ))}
      </View>
      {loading && <ActivityIndicator accessibilityLabel="Đang tải vận đơn" color={authColors.primary} />}
      {error && <AuthMessage>{error}</AuthMessage>}
      {!loading && data && (
        <View style={styles.section}>
          {data.items.length === 0 && <Text style={styles.text}>Không có vận đơn.</Text>}
          {data.items.map((item) => (
            <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={`Mở vận đơn ${item.shopOrderId}`}
              onPress={() => onOpen(item.id)} style={styles.card}>
              <Text style={styles.title}>{item.shopOrderId}</Text>
              <Text style={styles.state}>{statusLabels[item.status]}</Text>
              <Text style={styles.text}>Lấy hàng · {item.pickupAddress ?? 'Chưa có địa chỉ'}</Text>
              <Text style={styles.text}>Giao hàng · {item.deliveryAddress ?? 'Chưa có địa chỉ'}</Text>
            </Pressable>
          ))}
          {(page > 0 || data.hasNext) && (
            <View style={styles.toolbar}>
              {page > 0 && <AuthLink label="Trang trước" onPress={() => setPage(page - 1)} />}
              {data.hasNext && <AuthLink label="Trang sau" onPress={() => setPage(page + 1)} />}
            </View>
          )}
        </View>
      )}
    </AuthLayout>
  );
}

function StaffDetail({ api, session, onExpired, id, onClose }: StaffProps & { id: number; onClose: () => void }) {
  const load = useCallback(() => api.detail(session.accessToken, id), [api, session, id]);
  const { data, error, loading, refresh } = useStaffData<ShipmentDetail>(load, onExpired);
  const [reason, setReason] = useState('');
  const [recordingFailure, setRecordingFailure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string>();
  const pending = useRef(false);
  const close = useCallback(() => { if (!pending.current) onClose(); }, [onClose]);

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => { close(); return true; });
    return () => back.remove();
  }, [close]);

  useEffect(() => {
    if (data?.sync.status !== 'PENDING' || loading || busy) return;
    const timer = setTimeout(refresh, 2500);
    return () => clearTimeout(timer);
  }, [data, loading, busy, refresh]);

  async function act(action: ShipmentAction, body?: object) {
    if (pending.current || loading) return;
    pending.current = true;
    setBusy(true);
    setActionError(undefined);
    Keyboard.dismiss();
    try {
      await api.act(session.accessToken, id, action, body);
      setReason('');
      setRecordingFailure(false);
      refresh();
    } catch (cause) {
      if (cause instanceof StaffApiError && cause.status === 401) onExpired();
      else {
        setActionError(staffErrorMessage(cause));
        if (cause instanceof StaffApiError && (cause.status === 409 || cause.status === 403)) refresh();
      }
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  const shipment = data?.shipment;
  const role = session.staff.role;
  const canPickup = shipment?.status === 'WAITING_PICKUP' && !data?.needsMoreInformation &&
    ((role === 'COURIER' && shipment.handoverMethod === 'SHOP_PICKUP') ||
      (role === 'DROP_CENTER_STAFF' && shipment.handoverMethod === 'DROP_CENTER'));
  const canDeliver = shipment?.status === 'IN_TRANSIT' && role === 'COURIER';
  const version = shipment?.readyOrderVersion;

  return (
    <AuthLayout onBack={close}>
      <AuthHeading title={shipment?.shopOrderId ?? 'Chi tiết vận đơn'} description={shipment?.shipmentRef} />
      <AuthLink label="Làm mới chi tiết" onPress={() => { if (!pending.current && !loading) refresh(); }} />
      {(loading || busy) && <ActivityIndicator accessibilityLabel="Đang cập nhật" color={authColors.primary} />}
      {error && <AuthMessage>{error}</AuthMessage>}
      {actionError && <AuthMessage>{actionError}</AuthMessage>}
      {data && shipment && (
        <View style={styles.section}>
          <Text style={styles.state}>{statusLabels[shipment.status]}</Text>
          {data.sync.label && <Text accessibilityLiveRegion="polite" style={styles.title}>{data.sync.label}</Text>}
          {role === 'MANAGER' && data.sync.lastError && <AuthMessage>{data.sync.lastError}</AuthMessage>}
          {data.needsMoreInformation && <AuthMessage>Cần bổ sung thông tin vận đơn.</AuthMessage>}
          <ContactCard title={shipment.handoverMethod === 'DROP_CENTER' ? 'Điểm tiếp nhận' : 'Địa điểm lấy hàng'} contact={shipment.pickup} />
          <ContactCard title="Địa điểm giao hàng" contact={shipment.delivery} />
          {canPickup && version != null && (
            <AuthButton label="Xác nhận lấy hàng" onPress={() => act('pickup', { readyOrderVersion: version })} disabled={loading || busy} />
          )}
          {canDeliver && !recordingFailure && (
            <>
              <AuthButton label="Xác nhận đã giao" onPress={() => act('deliver')} disabled={loading || busy} />
              <AuthLink label="Giao không thành công" onPress={() => setRecordingFailure(true)} />
            </>
          )}
          {canDeliver && recordingFailure && (
            <>
              <AuthField label="Lý do giao thất bại" icon="create" value={reason} onChangeText={setReason} multiline />
              <AuthButton label="Lưu lần giao thất bại" onPress={() => act('delivery-failures', { reason: reason.trim() })}
                disabled={!reason.trim() || loading || busy} />
              <AuthLink label="Hủy ghi thất bại" onPress={() => { if (!busy) setRecordingFailure(false); }} />
            </>
          )}
          <Text accessibilityRole="header" style={styles.title}>Lịch sử vận đơn</Text>
          {data.history.map((entry, index) => (
            <View key={`${entry.occurredAt}-${index}`} style={styles.card}>
              <Text style={styles.title}>{historyLabels[entry.action] ?? entry.action}</Text>
              <Text style={styles.text}>{new Date(entry.occurredAt).toLocaleString('vi-VN')}</Text>
              {entry.staffAccountId != null && <Text style={styles.text}>Nhân viên #{entry.staffAccountId}</Text>}
              {entry.reason && <Text style={styles.text}>{entry.reason}</Text>}
            </View>
          ))}
        </View>
      )}
    </AuthLayout>
  );
}

function ContactCard({ title, contact }: { title: string; contact: Contact }) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.text}>{contact.address ?? 'Chưa có địa chỉ'}</Text>
      {contact.contactName && <Text style={styles.text}>{contact.contactName}</Text>}
      {contact.contactPhone && <Text style={styles.text}>{contact.contactPhone}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12, paddingVertical: 12 },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  filter: { borderWidth: 1, borderColor: authColors.border, borderRadius: 12, padding: 10 },
  selected: { borderColor: authColors.accent, backgroundColor: authColors.active },
  card: { borderWidth: 1, borderColor: authColors.border, borderRadius: 14, padding: 12, gap: 4 },
  title: { color: authColors.ink, fontSize: 16, fontWeight: '700' },
  text: { color: authColors.muted, fontSize: 15 },
  state: { color: authColors.accent, fontSize: 17, fontWeight: '700' },
});
