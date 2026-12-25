import { Ionicons } from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler, Keyboard, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { type PreviewShipment } from '../home/homePreview';
import { colors, styles as homeStyles } from '../home/homeStyles';
import { CourierChat, showCourierCallPreview } from './CourierChat';
import { JourneyMap } from './JourneyMap';
import { type ShipmentReview, ShipmentReviewModal } from './ShipmentReviewModal';
import { type CourierMessage, courierName, getJourney } from './shipmentJourneyPreview';

export function ShipmentJourneyScreen({ shipment, messages, review, onReview, onSend, onExit }: {
  shipment: PreviewShipment;
  messages: readonly CourierMessage[];
  review?: ShipmentReview;
  onReview: (review: ShipmentReview) => void;
  onSend: (message: CourierMessage) => void;
  onExit: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const journey = getJourney(shipment);

  const back = useCallback(() => {
    if (chatOpen) {
      Keyboard.dismiss();
      setChatOpen(false);
    } else if (expanded) {
      setExpanded(false);
    } else {
      onExit();
    }
  }, [chatOpen, expanded, onExit]);

  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      back();
      return true;
    });
    return () => listener.remove();
  }, [back]);

  const sheet = (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={expanded ? 'Thu gọn hành trình' : 'Xem đầy đủ hành trình'}
        accessibilityState={{ expanded }}
        onPress={() => setExpanded(!expanded)}
        style={styles.sheetHeading}
      >
        <View style={styles.handle} />
        <View style={styles.headingLine}>
          <Text accessibilityRole="header" style={styles.summaryTitle}>{journey.title}</Text>
          <Ionicons name={expanded ? 'chevron-down' : 'chevron-up'} size={18} color={colors.accent} />
        </View>
        <Text style={styles.summaryText}>{journey.summary}</Text>
      </Pressable>

      <View style={styles.courier}>
        <View style={styles.avatar}><Text style={styles.initials}>MA</Text></View>
        <View style={homeStyles.grow}>
          <Text style={styles.courierName}>{courierName}</Text>
          <Text style={homeStyles.rowSubtitle}>Nhân viên giao nhận mẫu</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Chat với nhân viên giao nhận" onPress={() => setChatOpen(true)} style={styles.action}>
          <Ionicons name="chatbubble-ellipses-outline" size={22} color={colors.accent} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Gọi nhân viên giao nhận" onPress={showCourierCallPreview} style={styles.action}>
          <Ionicons name="call-outline" size={20} color={colors.accent} />
        </Pressable>
      </View>

      {shipment.status === 'DELIVERED' && (
        <Pressable accessibilityRole="button" onPress={() => setReviewOpen(true)} style={styles.reviewAction}>
          <Ionicons name={review ? 'star' : 'star-outline'} size={19} color={colors.accent} />
          <Text style={homeStyles.link}>{review ? `Đã đánh giá ${review.rating}/5 · Chỉnh sửa` : 'Đánh giá giao hàng'}</Text>
        </Pressable>
      )}

      {expanded && (
        <View style={styles.metrics}>
          <Metric icon="receipt-outline" label="Mã vận đơn" value={shipment.code} />
          <Metric icon="time-outline" label="Dự kiến mẫu" value={journey.eta} />
          <Metric icon="cube-outline" label="Khối lượng mẫu" value="2,4 kg" />
        </View>
      )}
      <View style={styles.timeline}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>Tiến trình vận đơn</Text>
        {journey.steps.map(({ label, location }, index) => {
          const current = index === journey.currentStep;
          const reached = index <= journey.currentStep;
          const last = index === journey.steps.length - 1;
          return (
            <View key={label} style={styles.step}>
              <View style={styles.rail}>
                {!last && <View style={[styles.connector, index < journey.currentStep && styles.connectorReached]} />}
                <View style={[styles.marker, reached && styles.markerReached]}>
                  {current && <View style={styles.innerMarker} />}
                  {reached && !current && <Ionicons name="checkmark" size={11} color={colors.accent} />}
                </View>
              </View>
              <View style={styles.stepBody}>
                <Text style={[styles.stepTitle, !reached && styles.pendingTitle]}>{label}</Text>
                <Text style={homeStyles.rowSubtitle}>{location}</Text>
                {expanded && <Text style={current ? styles.currentText : homeStyles.rowSubtitle}>{current ? 'Mốc hiện tại' : reached ? 'Đã hoàn tất' : 'Đang chờ'}</Text>}
              </View>
            </View>
          );
        })}
      </View>
    </>
  );

  return (
    <SafeAreaView style={homeStyles.screen}>
      <StatusBar style="dark" />
      {chatOpen ? <CourierChat shipment={shipment} messages={messages} onSend={onSend} onBack={back} /> : (
        <>
          <View style={homeStyles.header}>
            <Pressable accessibilityRole="button" accessibilityLabel="Quay lại" onPress={back} style={homeStyles.iconButton}>
              <Ionicons name="arrow-back" size={22} color={colors.ink} />
            </Pressable>
            <Text accessibilityRole="header" style={[homeStyles.name, homeStyles.grow]}>
              Theo dõi <Text style={styles.code}>{shipment.code}</Text>
            </Text>
          </View>
          {expanded ? (
            <View style={styles.expandedLayout}>
              <View importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}><JourneyMap status={shipment.status} /></View>
              <Pressable accessibilityRole="button" accessibilityLabel="Đóng bảng hành trình" onPress={() => setExpanded(false)} style={[StyleSheet.absoluteFill, styles.scrim]} />
              <ScrollView style={styles.expandedSheet} contentContainerStyle={styles.sheetContent}>{sheet}</ScrollView>
            </View>
          ) : (
            <ScrollView contentContainerStyle={styles.compactContent}>
              <JourneyMap status={shipment.status} />
              <View style={[styles.sheetContent, styles.compactSheet]}>{sheet}</View>
            </ScrollView>
          )}
        </>
      )}
      {reviewOpen && (
        <ShipmentReviewModal initialReview={review} onCancel={() => setReviewOpen(false)} onSave={(value) => {
          onReview(value);
          setReviewOpen(false);
        }} />
      )}
    </SafeAreaView>
  );
}

function Metric({ icon, label, value }: { icon: 'receipt-outline' | 'time-outline' | 'cube-outline'; label: string; value: string }) {
  return (
    <View style={styles.metric}>
      <View style={styles.metricIcon}><Ionicons name={icon} size={19} color={colors.accent} /></View>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  code: { color: colors.accent },
  compactContent: { width: '100%', maxWidth: 540, alignSelf: 'center' },
  expandedLayout: { flex: 1, backgroundColor: '#DAEFE8', width: '100%', maxWidth: 540, alignSelf: 'center' },
  scrim: { backgroundColor: '#14262158' },
  expandedSheet: { flex: 1, marginTop: 42, backgroundColor: '#FFFFFF', borderTopLeftRadius: 26, borderTopRightRadius: 26, overflow: 'hidden' },
  compactSheet: { marginTop: -27, borderTopLeftRadius: 26, borderTopRightRadius: 26 },
  sheetContent: { backgroundColor: '#FFFFFF', paddingHorizontal: 19, paddingBottom: 18 },
  sheetHeading: { alignItems: 'center', paddingTop: 8, paddingBottom: 14, gap: 6, borderBottomWidth: 1, borderBottomColor: colors.line },
  handle: { backgroundColor: '#C9DBD5', height: 4, width: 34, borderRadius: 4, marginBottom: 5 },
  headingLine: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  summaryTitle: { color: colors.ink, fontSize: 18, fontWeight: '800', textAlign: 'center', flexShrink: 1 },
  summaryText: { fontSize: 13, color: colors.muted, textAlign: 'center' },
  courier: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line },
  avatar: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22, backgroundColor: colors.mint },
  initials: { color: colors.accent, fontSize: 15, fontWeight: '800' },
  courierName: { color: colors.ink, fontSize: 15, fontWeight: '800' },
  action: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line },
  reviewAction: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', minHeight: 45, paddingHorizontal: 10, gap: 7, borderRadius: 17, backgroundColor: colors.mint, marginTop: 10 },
  metrics: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 14, gap: 4, borderBottomWidth: 1, borderBottomColor: colors.line },
  metric: { flex: 1, alignItems: 'center', gap: 4 },
  metricIcon: { width: 39, height: 39, alignItems: 'center', justifyContent: 'center', borderRadius: 21, backgroundColor: colors.mint, marginBottom: 2 },
  metricValue: { color: colors.ink, fontSize: 13, fontWeight: '800', textAlign: 'center' },
  metricLabel: { color: colors.muted, fontSize: 11, textAlign: 'center' },
  timeline: { paddingTop: 12 },
  sectionTitle: { color: colors.ink, fontSize: 15, fontWeight: '800', marginBottom: 10 },
  step: { flexDirection: 'row', gap: 10, minHeight: 50 },
  rail: { position: 'relative', width: 20, alignItems: 'center' },
  connector: { position: 'absolute', top: 10, bottom: -1, width: 2, backgroundColor: '#D4E0DD' },
  connectorReached: { backgroundColor: '#7AC8B6' },
  marker: { width: 17, height: 17, borderRadius: 9, borderWidth: 2, borderColor: '#BCCBC7', backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  markerReached: { borderColor: colors.accent },
  innerMarker: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.accent },
  stepBody: { flex: 1, paddingBottom: 11 },
  stepTitle: { color: colors.ink, fontSize: 13, fontWeight: '800' },
  pendingTitle: { color: colors.muted },
  currentText: { color: colors.accent, fontSize: 12, fontWeight: '700', marginTop: 2 },
});
