import { Ionicons } from '@react-native-vector-icons/ionicons';
import * as Clipboard from 'expo-clipboard';
import { StatusBar } from 'expo-status-bar';
import { type ComponentRef, useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ShipmentStatusPill } from '../home/ShipmentStatusPill';
import { type PreviewShipment } from '../home/homePreview';
import { colors, styles as homeStyles } from '../home/homeStyles';
import { BarcodeScannerScreen } from './BarcodeScannerScreen';
import { ShipmentJourneyScreen } from './ShipmentJourneyScreen';
import { type ShipmentReview } from './ShipmentReviewModal';
import { type CourierChats, type CourierMessage } from './shipmentJourneyPreview';

const maxQueryLength = 64;
const sampleCode = 'MD247-1085';

export function TrackingScreen({ shipments, recents, courierChats, onSendCourierMessage, reviews, onReview, onRemember, onRemove, onClear, onExit }: {
  shipments: readonly PreviewShipment[];
  recents: string[];
  courierChats: CourierChats;
  onSendCourierMessage: (code: string, message: CourierMessage) => void;
  reviews: Record<string, ShipmentReview>;
  onReview: (code: string, review: ShipmentReview) => void;
  onRemember: (code: string) => void;
  onRemove: (code: string) => void;
  onClear: () => void;
  onExit: () => void;
}) {
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [message, setMessage] = useState('');
  const [selected, setSelected] = useState<PreviewShipment | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const matches = query ? shipments.filter(({ code }) => code.includes(query)) : [];
  const canSubmit = draft.trim().length > 0;

  const back = useCallback(() => {
    Keyboard.dismiss();
    onExit();
  }, [onExit]);

  useEffect(() => {
    if (selected || scannerOpen) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      back();
      return true;
    });
    return () => subscription.remove();
  }, [back, scannerOpen, selected]);

  function edit(value: string) {
    setDraft(value);
    setQuery('');
    setMessage('');
  }

  function search(value: string) {
    const code = value.trim().toUpperCase();
    if (!code) return;
    Keyboard.dismiss();
    setDraft(code);
    setQuery(code);
    setMessage('');
    onRemember(code);
  }

  async function paste() {
    try {
      const code = (await Clipboard.getStringAsync()).trim().split(/\r?\n/, 1)[0].slice(0, maxQueryLength);
      if (code) {
        edit(code);
        input.current?.focus();
      } else {
        setMessage('Bộ nhớ tạm chưa có mã để dán.');
      }
    } catch {
      setMessage('Chưa đọc được bộ nhớ tạm.');
    }
  }

  if (selected) {
    return (
      <ShipmentJourneyScreen
        shipment={selected}
        messages={courierChats[selected.code] ?? []}
        review={reviews[selected.code]}
        onReview={(review) => onReview(selected.code, review)}
        onSend={(message) => onSendCourierMessage(selected.code, message)}
        onExit={() => setSelected(null)}
      />
    );
  }

  if (scannerOpen) {
    return (
      <BarcodeScannerScreen shipments={shipments} onExit={() => setScannerOpen(false)} onOpen={(shipment) => {
        search(shipment.code);
        setScannerOpen(false);
        setSelected(shipment);
      }} />
    );
  }

  return (
    <SafeAreaView style={homeStyles.screen}>
      <StatusBar style="dark" />
      <View style={homeStyles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Quay lại" onPress={back} style={homeStyles.iconButton}>
          <Ionicons name="arrow-back" size={22} color={colors.ink} />
        </Pressable>
        <Text accessibilityRole="header" style={[homeStyles.name, homeStyles.grow]}>Tra cứu vận đơn</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Quét mã vận đơn"
          onPress={() => { Keyboard.dismiss(); setFocused(false); setScannerOpen(true); }}
          style={homeStyles.iconButton}
        >
          <Ionicons name="scan-outline" size={22} color={colors.accent} />
        </Pressable>
      </View>
      <KeyboardAvoidingView style={homeStyles.grow} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.searchHeader}>
          <View style={[styles.field, focused && styles.fieldFocused]}>
            <Ionicons name="search-outline" size={21} color={focused ? colors.accent : colors.muted} />
            <TextInput
              ref={input}
              accessibilityLabel="Mã vận đơn"
              placeholder="Nhập mã vận đơn"
              placeholderTextColor={colors.muted}
              selectionColor={colors.accent}
              autoFocus={!query}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={maxQueryLength}
              returnKeyType="search"
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onChangeText={edit}
              onSubmitEditing={() => search(draft)}
              value={draft}
              style={styles.input}
            />
            {!canSubmit ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Dán mã vận đơn" onPress={() => void paste()} style={styles.action}>
                <Ionicons name="clipboard-outline" size={20} color={colors.accent} />
              </Pressable>
            ) : (
              <>
                <Pressable accessibilityRole="button" accessibilityLabel="Xóa mã đang nhập" onPress={() => { edit(''); input.current?.focus(); }} style={styles.action}>
                  <Ionicons name="close-circle-outline" size={20} color={colors.muted} />
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel="Tìm mã vận đơn" onPress={() => search(draft)} style={[styles.action, styles.searchAction]}>
                  <Ionicons name="arrow-forward" size={21} color={colors.accent} />
                </Pressable>
              </>
            )}
          </View>
          {!!message && <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text>}
        </View>
        <ScrollView
          contentContainerStyle={[homeStyles.content, styles.body]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          {query ? (
            <>
              <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.sectionTitle}>
                Kết quả cho <Text style={styles.code}>“{query}”</Text>
              </Text>
              {matches.length > 0 ? matches.map((shipment) => (
                <Pressable
                  key={shipment.code}
                  accessibilityRole="button"
                  accessibilityLabel={`Theo dõi vận đơn ${shipment.code}, ${shipment.shop}`}
                  onPress={() => { Keyboard.dismiss(); setFocused(false); setSelected(shipment); }}
                  style={({ pressed }) => [styles.result, pressed && styles.pressed]}
                >
                  <View style={styles.resultIcon}><Ionicons name="cube-outline" size={25} color={colors.accent} /></View>
                  <View style={homeStyles.grow}>
                    <Text style={styles.resultTitle}>{shipment.code}</Text>
                    <Text style={styles.resultText}>{shipment.shop}</Text>
                    <ShipmentStatusPill status={shipment.status} />
                  </View>
                  <Ionicons name="chevron-forward" size={17} color={colors.muted} />
                </Pressable>
              )) : (
                <View style={styles.noResults}>
                  <View pointerEvents="none" importantForAccessibility="no-hide-descendants" style={styles.illustration}>
                    <View style={styles.orbit} />
                    <View style={styles.sparkTop} />
                    <View style={styles.sparkBottom} />
                    <View style={styles.parcel}><Ionicons name="cube-outline" size={56} color={colors.accent} /></View>
                    <View style={styles.lens}><Ionicons name="search" size={28} color="#FFFFFF" /></View>
                  </View>
                  <Text accessibilityRole="header" style={styles.emptyTitle}>Không tìm thấy vận đơn</Text>
                  <Text style={styles.emptyText}>Kiểm tra lại mã bạn đã nhập hoặc thử một mã vận đơn khác.</Text>
                  <Pressable accessibilityRole="button" onPress={() => input.current?.focus()} style={styles.linkButton}>
                    <Text style={homeStyles.link}>Sửa mã vận đơn</Text>
                  </Pressable>
                </View>
              )}
            </>
          ) : (
            <>
              <View style={styles.recentHeader}>
                <Text accessibilityRole="header" style={styles.sectionTitle}>Tìm kiếm gần đây</Text>
                {recents.length > 0 && (
                  <Pressable accessibilityRole="button" onPress={onClear} style={styles.linkButton}>
                    <Text style={homeStyles.link}>Xóa tất cả</Text>
                  </Pressable>
                )}
              </View>
              {recents.length > 0 ? recents.map((code) => (
                <View key={code} style={styles.recentRow}>
                  <Pressable accessibilityRole="button" accessibilityLabel={`Tra cứu lại ${code}`} onPress={() => search(code)} style={styles.recentCode}>
                    <Ionicons name="time-outline" size={19} color={colors.muted} />
                    <Text style={styles.recentText}>{code}</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" accessibilityLabel={`Xóa mã ${code} khỏi lịch sử`} onPress={() => onRemove(code)} style={styles.action}>
                    <Ionicons name="close-circle-outline" size={20} color={colors.muted} />
                  </Pressable>
                </View>
              )) : (
                <View style={styles.emptyHistory}>
                  <Text accessibilityLiveRegion="polite" style={styles.message}>Chưa có mã vận đơn đã tra cứu.</Text>
                  <Pressable accessibilityRole="button" onPress={() => search(sampleCode)} style={styles.linkButton}>
                    <Text style={homeStyles.link}>Thử mã {sampleCode}</Text>
                  </Pressable>
                </View>
              )}
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  searchHeader: { width: '100%', maxWidth: 540, alignSelf: 'center', paddingHorizontal: 20, paddingBottom: 12, gap: 6 },
  field: { minHeight: 54, borderRadius: 15, borderWidth: 1, borderColor: 'transparent', flexDirection: 'row', alignItems: 'center', backgroundColor: colors.field, paddingLeft: 12, paddingRight: 4, gap: 4 },
  fieldFocused: { backgroundColor: '#F0FBF7', borderColor: '#5FB3A3' },
  input: { flex: 1, minHeight: 48, color: colors.ink, fontSize: 15, paddingVertical: 8, paddingHorizontal: 5 },
  action: { width: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  searchAction: { backgroundColor: colors.mint },
  body: { flexGrow: 1, gap: 10 },
  sectionTitle: { color: colors.ink, fontSize: 17, fontWeight: '800', flexShrink: 1, paddingVertical: 7 },
  code: { color: colors.accent },
  recentHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 7, borderBottomWidth: 1, borderBottomColor: colors.line, minHeight: 44 },
  linkButton: { minHeight: 44, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  recentRow: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.line },
  recentCode: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 9, minHeight: 45, paddingRight: 5 },
  recentText: { color: colors.ink, fontSize: 14, flexShrink: 1 },
  emptyHistory: { gap: 2, alignItems: 'flex-start', paddingVertical: 5 },
  message: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  result: { flexDirection: 'row', alignItems: 'center', gap: 11, padding: 13, borderRadius: 18, borderWidth: 1, borderColor: colors.line, backgroundColor: '#FCFEFD' },
  pressed: { backgroundColor: colors.mint },
  resultIcon: { width: 49, height: 49, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: colors.mint },
  resultTitle: { color: colors.ink, fontSize: 15, fontWeight: '800' },
  resultText: { color: colors.muted, fontSize: 13, marginVertical: 2 },
  noResults: { flex: 1, minHeight: 270, paddingVertical: 17, gap: 10, alignItems: 'center', justifyContent: 'center' },
  illustration: { width: 192, height: 139, alignItems: 'center', justifyContent: 'center' },
  orbit: { position: 'absolute', width: 171, height: 111, borderWidth: 1, borderColor: '#AEDFCF', backgroundColor: '#EEF9F5', borderRadius: 56, transform: [{ rotate: '-15deg' }] },
  sparkTop: { position: 'absolute', top: 17, right: 16, width: 11, height: 11, borderRadius: 6, backgroundColor: '#72C6B3' },
  sparkBottom: { position: 'absolute', bottom: 25, left: 17, width: 7, height: 7, borderRadius: 4, backgroundColor: '#72C6B3' },
  parcel: { width: 99, height: 99, borderRadius: 28, backgroundColor: '#CFEFE5', alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-10deg' }] },
  lens: { position: 'absolute', right: 30, bottom: 11, width: 49, height: 49, borderRadius: 25, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#FFFFFF' },
  emptyTitle: { color: colors.ink, fontSize: 19, fontWeight: '800', textAlign: 'center' },
  emptyText: { color: colors.muted, fontSize: 14, lineHeight: 21, maxWidth: 278, textAlign: 'center' },
});
