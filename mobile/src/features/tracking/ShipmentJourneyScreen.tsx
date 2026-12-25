import { Ionicons } from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler, Keyboard, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PreviewPortrait } from '../../components/PreviewPortrait';
import { type PreviewShipment } from '../home/homePreview';
import { colors, styles as homeStyles } from '../home/homeStyles';
import { InboxCallScreen } from '../inbox/InboxCallScreen';
import { CourierChat, showCourierCallPreview } from './CourierChat';
import { JourneyMap } from './JourneyMap';
import { ShipmentIssueModal } from './ShipmentIssueModal';
import { type ShipmentReview, ShipmentReviewModal } from './ShipmentReviewModal';
import { type CourierMessage, courierName, getJourney } from './shipmentJourneyPreview';

export function ShipmentJourneyScreen({ shipment, messages, review, onReview, onSend, onExit, orderIssue }: {
  shipment: PreviewShipment;
  messages: readonly CourierMessage[];
  review?: ShipmentReview;
  onReview: (review: ShipmentReview) => void;
  onSend: (message: CourierMessage) => void;
  onExit: () => void;
  orderIssue?: { description?: string; onSave: (description: string) => void };
}) {
  const [expanded, setExpanded] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [issueOpen, setIssueOpen] = useState(false);
  const [callStartedAt, setCallStartedAt] = useState<number>();
  const journey = getJourney(shipment);
  const callCourier = orderIssue ? () => {
    Keyboard.dismiss();
    setCallStartedAt(Date.now());
  } : showCourierCallPreview;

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

  const summary = (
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
  );

  const courier = (
    <View style={styles.courier}>
      {orderIssue ? <PreviewPortrait index={0} size={46} backgroundColor={colors.mint} />
        : <View style={styles.avatar}><Text style={styles.initials}>MA</Text></View>}
      <View style={homeStyles.grow}>
        <Text style={styles.courierName}>{courierName}</Text>
        <Text style={homeStyles.rowSubtitle}>Nhân viên giao nhận mẫu</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Chat với nhân viên giao nhận" onPress={() => setChatOpen(true)} style={styles.action}>
        <Ionicons name="chatbubble-ellipses-outline" size={22} color={colors.accent} />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Gọi nhân viên giao nhận" onPress={callCourier} style={styles.action}>
        <Ionicons name="call-outline" size={20} color={colors.accent} />
      </Pressable>
    </View>
  );

  const reviewAction = shipment.status === 'DELIVERED' && (
    <Pressable accessibilityRole="button" onPress={() => setReviewOpen(true)} style={styles.reviewAction}>
      <Ionicons name={review ? 'star' : 'star-outline'} size={19} color={colors.accent} />
      <Text style={homeStyles.link}>{review ? `Đã đánh giá ${review.rating}/5 · Chỉnh sửa` : 'Đánh giá giao hàng'}</Text>
    </Pressable>
  );

  const metrics = (
    <View style={styles.metrics}>
      <Metric icon="receipt-outline" label="Mã vận đơn" value={shipment.code} />
      <Metric icon="time-outline" label="Dự kiến mẫu"
        value={shipment.status === 'DELIVERED' ? 'Đã giao' : shipment.deliveryEstimate ?? journey.eta} />
      <Metric icon="cube-outline" label="Khối lượng" value={`${shipment.weight} kg`} />
    </View>
  );

  const steps = journey.steps.map((step, index) => ({
    ...step,
    current: index === journey.currentStep,
    reached: index <= journey.currentStep,
    detail: index === journey.currentStep ? 'Mốc hiện tại' : index < journey.currentStep ? 'Đã hoàn tất' : 'Đang chờ',
  }));
  if (orderIssue && shipment.createdAt) {
    steps.unshift({
      label: 'Đã tạo vận đơn',
      location: shipment.shop,
      current: false,
      reached: true,
      detail: shipment.createdAt.toLocaleDateString('vi-VN'),
    });
  }

  const timeline = (
    <View style={styles.timeline}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>Tiến trình vận đơn</Text>
      {steps.map(({ label, location, current, reached, detail }, index) => {
        const next = steps[index + 1];
        return (
          <View key={label} style={styles.step}>
            <View style={styles.rail}>
              {next && <View style={[styles.connector, next.reached && styles.connectorReached]} />}
              <View style={[styles.marker, reached && styles.markerReached]}>
                {current && <View style={styles.innerMarker} />}
                {reached && !current && <Ionicons name="checkmark" size={11} color={colors.accent} />}
              </View>
            </View>
            <View style={styles.stepBody}>
              <Text style={[styles.stepTitle, !reached && styles.pendingTitle]}>{label}</Text>
              <Text style={homeStyles.rowSubtitle}>{location}</Text>
              {(expanded || orderIssue) && <Text style={current ? styles.currentText : homeStyles.rowSubtitle}>{detail}</Text>}
            </View>
          </View>
        );
      })}
    </View>
  );

  const sheet = (
    <>
      {summary}
      {courier}
      {reviewAction}
      {expanded && metrics}
      {timeline}
    </>
  );

  return (
    <SafeAreaView style={homeStyles.screen}>
      <StatusBar style="dark" />
      {chatOpen ? <CourierChat shipment={shipment} messages={messages} onSend={onSend} onBack={back} onCall={callCourier} /> : (
        <>
          <View style={homeStyles.header}>
            <Pressable accessibilityRole="button" accessibilityLabel="Quay lại" onPress={back} style={homeStyles.iconButton}>
              <Ionicons name="arrow-back" size={22} color={colors.ink} />
            </Pressable>
            <Text accessibilityRole="header" style={[homeStyles.name, homeStyles.grow]}>
              Theo dõi <Text style={styles.code}>{shipment.code}</Text>
            </Text>
          </View>
          {orderIssue ? (
            <ScrollView contentContainerStyle={[styles.compactContent, styles.orderContent]}>
              {courier}
              {metrics}
              {timeline}
              {reviewAction}
              <Pressable accessibilityRole="button" onPress={() => setIssueOpen(true)} style={styles.reportAction}>
                <Text style={homeStyles.link}>{orderIssue.description ? 'Xem báo cáo đã lưu' : 'Báo cáo sự cố'}</Text>
              </Pressable>
            </ScrollView>
          ) : expanded ? (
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
      {issueOpen && orderIssue && (
        <ShipmentIssueModal code={shipment.code} initialDescription={orderIssue.description}
          onCancel={() => setIssueOpen(false)} onSave={(description) => {
            orderIssue.onSave(description);
            setIssueOpen(false);
          }} />
      )}
      {callStartedAt !== undefined && (
        <InboxCallScreen contact={{ name: courierName, portrait: 0 }} startedAt={callStartedAt} onEnd={() => setCallStartedAt(undefined)} />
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
  orderContent: { paddingHorizontal: 20, paddingBottom: 18 },
  reportAction: { minHeight: 49, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center', borderRadius: 25, marginTop: 12 },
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
