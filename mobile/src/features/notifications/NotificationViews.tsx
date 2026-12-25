import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { previewShipments } from '../home/homePreview';
import { colors, styles as homeStyles } from '../home/homeStyles';
import { type PreviewNotification, notificationAppearance, notificationDay, previewNotifications } from './notificationPreview';

type NotificationListProps = {
  today: Date;
  unreadIds: ReadonlySet<string>;
  unreadOnly: boolean;
  onFilterChange: (unreadOnly: boolean) => void;
  onOpen: (notification: PreviewNotification) => void;
};

export function NotificationList({ today, unreadIds, unreadOnly, onFilterChange, onOpen }: NotificationListProps) {
  const visible = previewNotifications.filter(({ id }) => !unreadOnly || unreadIds.has(id));
  const days = [...new Set(visible.map(({ daysAgo }) => daysAgo))];

  return (
    <>
      <View style={styles.filters}>
        {[{ only: false, label: 'Tất cả' }, { only: true, label: 'Chưa đọc' }].map(({ only, label }) => (
          <Pressable
            key={label}
            accessibilityRole="button"
            accessibilityState={{ selected: unreadOnly === only }}
            onPress={() => onFilterChange(only)}
            style={[styles.filter, unreadOnly === only && styles.activeFilter]}
          >
            <Text style={[styles.filterLabel, unreadOnly === only && styles.activeFilterLabel]}>{label}</Text>
            {only && unreadIds.size > 0 && <Text style={styles.badge}>{unreadIds.size}</Text>}
          </Pressable>
        ))}
      </View>
      {days.map((day) => (
        <View key={day} style={styles.day}>
          <Text accessibilityRole="header" style={styles.dayLabel}>{notificationDay(day, today)}</Text>
          {visible.filter(({ daysAgo }) => daysAgo === day).map((notification) => {
            const unread = unreadIds.has(notification.id);
            return (
              <Pressable
                key={notification.id}
                accessibilityRole="button"
                accessibilityLabel={`${unread ? 'Chưa đọc. ' : ''}${notification.title}. ${notification.description} ${notification.code}, ${notification.time}`}
                accessibilityHint="Mở chi tiết vận đơn"
                onPress={() => onOpen(notification)}
                style={({ pressed }) => [styles.card, unread && styles.unreadCard, pressed && styles.pressed]}
              >
                <NotificationIcon notification={notification} />
                <View style={homeStyles.grow}>
                  <Text style={styles.title}>{notification.title}</Text>
                  <Text style={styles.description}>{notification.description}</Text>
                  <Text style={styles.metadata}>{notification.code} · {notification.time}</Text>
                </View>
                {unread && <View style={styles.unreadDot} />}
              </Pressable>
            );
          })}
        </View>
      ))}
      {visible.length === 0 && (
        <View style={styles.empty}>
          <Ionicons name="checkmark-done-outline" size={32} color={colors.accent} />
          <Text accessibilityLiveRegion="polite" style={styles.title}>Bạn đã đọc hết thông báo</Text>
          <Pressable accessibilityRole="button" onPress={() => onFilterChange(false)} style={styles.emptyAction}>
            <Text style={homeStyles.link}>Xem tất cả thông báo</Text>
          </Pressable>
        </View>
      )}
    </>
  );
}

export function NotificationMenu({ canMarkRead, onMarkRead, onHistory }: {
  canMarkRead: boolean;
  onMarkRead: () => void;
  onHistory: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Tùy chọn thông báo"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(true)}
        style={homeStyles.iconButton}
      >
        <Ionicons name="ellipsis-horizontal" size={22} color={colors.ink} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <SafeAreaView style={styles.overlay}>
          <Pressable accessibilityRole="button" accessibilityLabel="Đóng tùy chọn" onPress={() => setOpen(false)} style={StyleSheet.absoluteFill} />
          <View style={styles.menuFrame}>
            <View style={styles.menu}>
              <Pressable accessibilityRole="button" accessibilityState={{ disabled: !canMarkRead }} disabled={!canMarkRead} onPress={() => { setOpen(false); onMarkRead(); }} style={styles.menuItem}>
                <Ionicons name="checkmark-done-outline" size={21} color={canMarkRead ? colors.accent : colors.muted} />
                <Text style={[styles.title, !canMarkRead && styles.description]}>Đánh dấu tất cả đã đọc</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => { setOpen(false); onHistory(); }} style={styles.menuItem}>
                <Ionicons name="time-outline" size={21} color={colors.accent} />
                <Text style={styles.title}>Lịch sử hoạt động</Text>
              </Pressable>
            </View>
          </View>
        </SafeAreaView>
      </Modal>
    </>
  );
}

export function ActivityRows({ notifications, today, compact = false, onOpen }: {
  notifications: readonly PreviewNotification[];
  today: Date;
  compact?: boolean;
  onOpen: (notification: PreviewNotification) => void;
}) {
  return notifications.map((notification) => (
    <Pressable key={notification.id} accessibilityRole="button" onPress={() => onOpen(notification)} style={homeStyles.row}>
      <NotificationIcon notification={notification} compact />
      <View style={homeStyles.grow}>
        <Text style={homeStyles.rowTitle}>{notification.title}</Text>
        <Text style={homeStyles.rowSubtitle}>
          {compact ? `${notification.code} · ${previewShipments.find(({ code }) => code === notification.code)?.shop ?? ''}` : notification.description}
        </Text>
        {!compact && <Text style={styles.metadata}>{notification.code} · {notificationDay(notification.daysAgo, today)} · {notification.time}</Text>}
      </View>
      {compact
        ? <Text style={homeStyles.time}>{notification.time}</Text>
        : <Ionicons name="chevron-forward" size={16} color={colors.muted} />}
    </Pressable>
  ));
}

function NotificationIcon({ notification, compact = false }: { notification: PreviewNotification; compact?: boolean }) {
  const { background, color, icon } = notificationAppearance(notification);
  return (
    <View style={[compact ? homeStyles.rowIcon : styles.icon, { backgroundColor: background }]}>
      <Ionicons name={icon} size={compact ? 21 : 24} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingTop: 4 },
  filter: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 44, paddingHorizontal: 15, borderRadius: 16, borderWidth: 1, borderColor: colors.line },
  activeFilter: { backgroundColor: colors.mint, borderColor: '#ABDCCF' },
  filterLabel: { color: colors.muted, fontSize: 14, fontWeight: '600' },
  activeFilterLabel: { color: colors.accent, fontWeight: '800' },
  badge: { color: '#FFFFFF', backgroundColor: colors.accent, borderRadius: 10, paddingHorizontal: 6, fontSize: 11, fontWeight: '800', overflow: 'hidden' },
  day: { gap: 8, marginTop: 8 },
  dayLabel: { color: colors.ink, fontSize: 15, fontWeight: '800', marginBottom: 2 },
  card: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 13, borderRadius: 18, borderWidth: 1, borderColor: colors.line, backgroundColor: '#FFFFFF' },
  unreadCard: { backgroundColor: '#F3FBF8', borderColor: '#BFE6D9' },
  pressed: { backgroundColor: colors.mint },
  icon: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  title: { color: colors.ink, fontSize: 14, fontWeight: '800', flexShrink: 1 },
  description: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 3 },
  metadata: { color: colors.accent, fontSize: 12, fontWeight: '600', marginTop: 5 },
  unreadDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.accent, marginTop: 6 },
  empty: { alignItems: 'center', paddingVertical: 38, gap: 9 },
  emptyAction: { minHeight: 44, justifyContent: 'center' },
  overlay: { flex: 1, backgroundColor: '#11282340' },
  menuFrame: { width: '100%', maxWidth: 540, alignSelf: 'center', alignItems: 'flex-end', paddingHorizontal: 20, paddingTop: 60 },
  menu: { backgroundColor: '#FFFFFF', borderRadius: 17, borderWidth: 1, borderColor: colors.line, padding: 5, elevation: 5 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 46, paddingHorizontal: 12, paddingVertical: 7 },
});
