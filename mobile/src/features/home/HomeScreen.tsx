import { Ionicons } from '@react-native-vector-icons/ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { type ComponentProps, useEffect, useState } from 'react';
import { BackHandler, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActivityRows, NotificationList, NotificationMenu } from '../notifications/NotificationViews';
import { type PreviewNotification, previewNotifications } from '../notifications/notificationPreview';
import { DropCentersScreen } from '../drop-centers/DropCentersScreen';
import { HelpCenterScreen } from '../help-center/HelpCenterScreen';
import { MakeOrderScreen } from '../make-order/MakeOrderScreen';
import { CheckRatesScreen } from '../rates/CheckRatesScreen';
import { ShipmentJourneyScreen } from '../tracking/ShipmentJourneyScreen';
import { type ShipmentReview } from '../tracking/ShipmentReviewModal';
import { TrackingScreen } from '../tracking/TrackingScreen';
import { type CourierChats, type CourierMessage } from '../tracking/shipmentJourneyPreview';
import { WalletScreen } from '../wallet/WalletScreen';
import { addPreviewTopUp, createWalletPreview } from '../wallet/walletPreview';
import { type HomeProfile, type PreviewShipment, type ShipmentStatus, previewShipments, shipmentStatuses } from './homePreview';
import { colors, styles } from './homeStyles';
import { ShipmentStatusPill } from './ShipmentStatusPill';

type IconName = ComponentProps<typeof Ionicons>['name'];
type Tab = 'home' | 'shipments' | 'notifications' | 'profile';
type Filter = 'all' | ShipmentStatus;

const tabs: { id: Tab; label: string; icon: IconName; selectedIcon: IconName }[] = [
  { id: 'home', label: 'Trang chủ', icon: 'home-outline', selectedIcon: 'home' },
  { id: 'shipments', label: 'Vận đơn', icon: 'receipt-outline', selectedIcon: 'receipt' },
  { id: 'notifications', label: 'Thông báo', icon: 'notifications-outline', selectedIcon: 'notifications' },
  { id: 'profile', label: 'Hồ sơ', icon: 'person-outline', selectedIcon: 'person' },
];

const shortcuts: { filter: Filter; label: string; icon: IconName }[] = [
  { filter: 'all', label: 'Tất cả vận đơn', icon: 'file-tray-full-outline' },
  ...Object.entries(shipmentStatuses).map(([filter, status]) => ({
    filter: filter as ShipmentStatus, label: status.label, icon: status.icon,
  })),
];
const pendingCount = previewShipments.filter(({ status }) => status !== 'DELIVERED').length;

export function HomeScreen({ profile, onExit }: { profile?: HomeProfile; onExit: () => void }) {
  const [tab, setTab] = useState<Tab>('home');
  const [filter, setFilter] = useState<Filter>('all');
  const [trackingOpen, setTrackingOpen] = useState(false);
  const [ratesOpen, setRatesOpen] = useState(false);
  const [dropCentersOpen, setDropCentersOpen] = useState(false);
  const [makeOrderOpen, setMakeOrderOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [selected, setSelected] = useState<PreviewShipment | null>(null);
  const [courierChats, setCourierChats] = useState<CourierChats>({});
  const [reviews, setReviews] = useState<Record<string, ShipmentReview>>({});
  const [showHistory, setShowHistory] = useState(false);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);
  const [wallet, setWallet] = useState(createWalletPreview);
  const [unreadIds, setUnreadIds] = useState(() => new Set<string>(
    previewNotifications.filter(({ unread }) => unread).map(({ id }) => id),
  ));
  const [today] = useState(() => new Date());
  const isHome = tab === 'home' && !showHistory;
  const isInbox = tab === 'notifications' && !showHistory;
  const name = profile?.name || 'Nhân viên giao nhận';
  const filteredShipments = previewShipments.filter(({ status }) => filter === 'all' || filter === status);

  useEffect(() => {
    if (walletOpen || trackingOpen || ratesOpen || dropCentersOpen || makeOrderOpen || helpOpen || selected) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (showHistory) setShowHistory(false);
      else if (tab !== 'home') setTab('home');
      else onExit();
      return true;
    });
    return () => back.remove();
  }, [dropCentersOpen, helpOpen, makeOrderOpen, onExit, ratesOpen, selected, showHistory, tab, trackingOpen, walletOpen]);

  function navigate(next: Tab, nextFilter: Filter = 'all') {
    setSelected(null);
    setShowHistory(false);
    setFilter(nextFilter);
    setTab(next);
  }

  function openNotification(notification: PreviewNotification) {
    const shipment = previewShipments.find(({ code }) => code === notification.code);
    if (!shipment) return;
    setUnreadIds((previous) => {
      const next = new Set(previous);
      next.delete(notification.id);
      return next;
    });
    setSelected(shipment);
  }

  function goBack() {
    if (showHistory) setShowHistory(false);
    else navigate('home');
  }

  function sendCourierMessage(code: string, message: CourierMessage) {
    setCourierChats((previous) => ({ ...previous, [code]: [...(previous[code] ?? []), message] }));
  }

  function saveReview(code: string, review: ShipmentReview) {
    setReviews((previous) => ({ ...previous, [code]: review }));
  }

  if (walletOpen) {
    return (
      <WalletScreen
        name={profile?.name || 'MDucDelivery'}
        wallet={wallet}
        onAddCard={() => setWallet((previous) => ({ ...previous, extraCard: true }))}
        onTopUp={(amount, method, date) => setWallet((previous) => addPreviewTopUp(previous, amount, method, date))}
        onExit={() => setWalletOpen(false)}
      />
    );
  }

  if (ratesOpen) return <CheckRatesScreen onExit={() => setRatesOpen(false)} />;

  if (dropCentersOpen) {
    return <DropCentersScreen avatar={profile?.avatar} onExit={() => setDropCentersOpen(false)} />;
  }

  if (makeOrderOpen) return <MakeOrderScreen onExit={() => setMakeOrderOpen(false)} />;

  if (helpOpen) return <HelpCenterScreen onExit={() => setHelpOpen(false)} />;

  if (trackingOpen) {
    return (
      <TrackingScreen
        recents={recentSearches}
        courierChats={courierChats}
        onSendCourierMessage={sendCourierMessage}
        reviews={reviews}
        onReview={saveReview}
        onRemember={(code) => setRecentSearches((previous) => [code, ...previous.filter((item) => item !== code)].slice(0, 8))}
        onRemove={(code) => setRecentSearches((previous) => previous.filter((item) => item !== code))}
        onClear={() => setRecentSearches([])}
        onExit={() => setTrackingOpen(false)}
      />
    );
  }

  if (selected) {
    return (
      <ShipmentJourneyScreen
        shipment={selected}
        messages={courierChats[selected.code] ?? []}
        review={reviews[selected.code]}
        onReview={(review) => saveReview(selected.code, review)}
        onSend={(message) => sendCourierMessage(selected.code, message)}
        onExit={() => setSelected(null)}
      />
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      {isHome ? (
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="Mở hồ sơ" onPress={() => navigate('profile')}>
            <Avatar uri={profile?.avatar} />
          </Pressable>
          <View style={styles.grow}>
            <Text style={styles.greeting}>Xin chào,</Text>
            <Text accessibilityRole="header" style={styles.name} numberOfLines={2}>{name}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={unreadIds.size ? `Thông báo, ${unreadIds.size} chưa đọc` : 'Thông báo'}
            onPress={() => navigate('notifications')}
            style={styles.iconButton}
          >
            <Ionicons name="notifications-outline" size={23} color={colors.ink} />
            {unreadIds.size > 0 && <View style={styles.bellDot} />}
          </Pressable>
        </View>
      ) : (
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
            onPress={goBack}
            style={styles.iconButton}
          >
            <Ionicons name="arrow-back" size={22} color={colors.ink} />
          </Pressable>
          <Text accessibilityRole="header" style={[styles.name, styles.grow]}>
            {showHistory ? 'Lịch sử hoạt động' : tabs.find(({ id }) => id === tab)?.label}
          </Text>
          {isInbox && (
            <NotificationMenu
              canMarkRead={unreadIds.size > 0}
              onMarkRead={() => setUnreadIds(new Set())}
              onHistory={() => setShowHistory(true)}
            />
          )}
        </View>
      )}

      <ScrollView
        key={showHistory ? 'history' : tab}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {showHistory ? (
          <View><ActivityRows notifications={previewNotifications} today={today} onOpen={openNotification} /></View>
        ) : isHome ? (
          <>
            <LinearGradient colors={['#087465', '#0D937D', '#13AB92']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
              <View pointerEvents="none" importantForAccessibility="no-hide-descendants" style={styles.heroArt}>
                <View style={styles.heroRing} />
                <View style={styles.heroSquare} />
                <Ionicons name="cube-outline" size={85} color="#FFFFFF55" style={styles.heroCube} />
              </View>
              <View style={styles.heroTop}>
                <Text style={styles.heroBrand}>MDucDelivery</Text>
                <Text style={styles.heroBadge}>Bản xem thử</Text>
              </View>
              <Text style={styles.heroLabel}>Vận đơn cần xử lý</Text>
              <Text style={styles.heroCount}>{String(pendingCount).padStart(2, '0')}</Text>
              <Text style={styles.heroCaption}>Chờ lấy hàng và đang giao</Text>
            </LinearGradient>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tra cứu vận đơn"
              onPress={() => setTrackingOpen(true)}
              style={({ pressed }) => [styles.search, pressed && styles.pressed]}
            >
              <Ionicons name="search-outline" size={21} color={colors.muted} />
              <Text style={styles.searchPrompt}>Nhập mã vận đơn</Text>
              <Ionicons name="arrow-forward" size={20} color={colors.accent} />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => setRatesOpen(true)}
              style={({ pressed }) => [styles.search, pressed && styles.pressed]}
            >
              <Ionicons name="calculator-outline" size={21} color={colors.accent} />
              <Text style={[styles.searchPrompt, styles.rowTitle]}>Tra cước</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.accent} />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => setDropCentersOpen(true)}
              style={({ pressed }) => [styles.search, pressed && styles.pressed]}
            >
              <Ionicons name="location-outline" size={21} color={colors.accent} />
              <Text style={[styles.searchPrompt, styles.rowTitle]}>Điểm gửi gần bạn</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.accent} />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => setMakeOrderOpen(true)}
              style={({ pressed }) => [styles.search, pressed && styles.pressed]}
            >
              <Ionicons name="add-circle-outline" size={21} color={colors.accent} />
              <Text style={[styles.searchPrompt, styles.rowTitle]}>Tạo đơn</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.accent} />
            </Pressable>

            {[shortcuts.slice(0, 2), shortcuts.slice(2)].map((row) => (
              <View key={row[0].filter} style={styles.shortcutRow}>
                {row.map((shortcut) => (
                  <Pressable
                    key={shortcut.filter}
                    accessibilityRole="button"
                    onPress={() => navigate('shipments', shortcut.filter)}
                    style={({ pressed }) => [styles.shortcut, pressed && styles.pressed]}
                  >
                    <View style={styles.shortcutIcon}><Ionicons name={shortcut.icon} size={22} color={colors.accent} /></View>
                    <Text style={styles.shortcutLabel}>{shortcut.label}</Text>
                  </Pressable>
                ))}
              </View>
            ))}

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text accessibilityRole="header" style={styles.sectionTitle}>Hoạt động gần đây</Text>
                <Pressable accessibilityRole="button" onPress={() => setShowHistory(true)} style={styles.textButton}>
                  <Text style={styles.link}>Xem tất cả</Text>
                  <Ionicons name="chevron-forward" size={14} color={colors.accent} />
                </Pressable>
              </View>
              <ActivityRows notifications={previewNotifications.slice(0, 3)} today={today} compact onOpen={openNotification} />
            </View>
          </>
        ) : tab === 'shipments' ? (
          <>
            <View style={styles.filters}>
              {shortcuts.map((shortcut) => (
                <Pressable key={shortcut.filter} accessibilityRole="button" accessibilityState={{ selected: filter === shortcut.filter }} onPress={() => setFilter(shortcut.filter)} style={[styles.filter, filter === shortcut.filter && styles.filterSelected]}>
                  <Text style={[styles.filterLabel, filter === shortcut.filter && styles.link]}>{shortcut.label}</Text>
                </Pressable>
              ))}
            </View>
            {filteredShipments.length === 0 && <Text accessibilityLiveRegion="polite" style={styles.empty}>Không tìm thấy vận đơn phù hợp.</Text>}
            {filteredShipments.map((shipment) => (
              <Pressable key={shipment.code} accessibilityRole="button" onPress={() => setSelected(shipment)} style={styles.shipment}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.rowTitle}>{shipment.code}</Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.muted} />
                </View>
                <Text style={styles.rowSubtitle}>{shipment.shop}</Text>
                <ShipmentStatusPill status={shipment.status} />
              </Pressable>
            ))}
          </>
        ) : isInbox ? (
          <NotificationList
            today={today}
            unreadIds={unreadIds}
            unreadOnly={unreadOnly}
            onFilterChange={setUnreadOnly}
            onOpen={openNotification}
          />
        ) : (
          <View style={styles.detail}>
            <Avatar uri={profile?.avatar} />
            <Text style={styles.sectionTitle}>{name}</Text>
            <Text style={styles.rowSubtitle}>Bản xem thử</Text>
            <Pressable accessibilityRole="button" onPress={() => setWalletOpen(true)} style={styles.row}>
              <View style={[styles.rowIcon, styles.walletIcon]}>
                <Ionicons name="wallet-outline" size={21} color={colors.accent} />
              </View>
              <Text style={[styles.rowTitle, styles.grow]}>Ví của tôi</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.accent} />
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => setHelpOpen(true)} style={styles.row}>
              <View style={[styles.rowIcon, styles.walletIcon]}>
                <Ionicons name="help-circle-outline" size={22} color={colors.accent} />
              </View>
              <Text style={[styles.rowTitle, styles.grow]}>Trung tâm trợ giúp</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.accent} />
            </Pressable>
            <Pressable accessibilityRole="button" onPress={onExit} style={styles.textButton}>
              <Ionicons name="log-out-outline" size={21} color={colors.accent} />
              <Text style={styles.link}>Thoát bản xem thử</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      <View style={styles.tabBar}>
        {tabs.map(({ id, label, icon, selectedIcon }) => {
          const active = tab === id;
          return (
            <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: active }} onPress={() => navigate(id)} style={styles.tab}>
              <View style={[styles.tabIcon, active && styles.tabIconSelected]}>
                <Ionicons name={active ? selectedIcon : icon} size={21} color={active ? colors.accent : colors.muted} />
              </View>
              <Text style={[styles.tabLabel, active && styles.tabLabelSelected]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

function Avatar({ uri }: { uri?: string }) {
  return (
    <View style={styles.avatar} importantForAccessibility="no-hide-descendants">
      {uri ? <Image source={{ uri }} style={styles.avatarImage} /> : <Ionicons name="person" size={21} color={colors.accent} />}
    </View>
  );
}
