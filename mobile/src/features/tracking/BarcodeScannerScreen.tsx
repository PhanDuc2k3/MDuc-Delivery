import { Ionicons } from '@react-native-vector-icons/ionicons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Image, Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthButton } from '../auth/AuthLayout';
import { ShipmentStatusPill } from '../home/ShipmentStatusPill';
import { type PreviewShipment } from '../home/homePreview';
import { colors, styles as homeStyles } from '../home/homeStyles';

const sampleCode = 'MD247-1084';

export function BarcodeScannerScreen({ shipments, onExit, onOpen }: {
  shipments: readonly PreviewShipment[];
  onExit: () => void;
  onOpen: (shipment: PreviewShipment) => void;
}) {
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [torch, setTorch] = useState(false);
  const [cameraError, setCameraError] = useState(false);
  const [code, setCode] = useState('');
  const scanLocked = useRef(false);
  const shipment = shipments.find((item) => item.code === code || item.code === `MD247-${code}`);
  const live = !!permission?.granted && cameraEnabled && !cameraError;

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      onExit();
      return true;
    });
    return () => back.remove();
  }, [onExit]);

  async function enableCamera() {
    setCameraError(false);
    if (permission?.granted) {
      setCameraEnabled(true);
      return;
    }
    try {
      if (permission?.canAskAgain === false) {
        await Linking.openSettings();
        setCameraEnabled(true);
        return;
      }
      const result = await requestPermission();
      setCameraEnabled(result.granted);
    } catch {
      setCameraError(true);
    }
  }

  function readCode(value: string) {
    const scanned = value.trim().toUpperCase().slice(0, 64);
    if (!scanned || scanLocked.current) return;
    scanLocked.current = true;
    setTorch(false);
    setCode(scanned);
  }

  function reset() {
    setCode('');
    scanLocked.current = false;
  }

  return (
    <SafeAreaView style={homeStyles.screen}>
      <StatusBar style="dark" />
      <View style={homeStyles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Quay lại" onPress={onExit} style={homeStyles.iconButton}>
          <Ionicons name="arrow-back" size={22} color={colors.ink} />
        </Pressable>
        <Text accessibilityRole="header" style={[homeStyles.name, homeStyles.grow]}>Quét mã vận đơn</Text>
        {live && (
          <Pressable accessibilityRole="button" accessibilityLabel={torch ? 'Tắt đèn pin' : 'Bật đèn pin'} onPress={() => setTorch(!torch)} style={homeStyles.iconButton}>
            <Ionicons name={torch ? 'flash' : 'flash-outline'} size={21} color={colors.accent} />
          </Pressable>
        )}
      </View>
      <View style={styles.stage}>
        {live && (
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            enableTorch={torch}
            barcodeScannerSettings={{ barcodeTypes: ['qr', 'code128', 'code39', 'ean13', 'ean8', 'upc_a', 'itf14'] }}
            onBarcodeScanned={code ? undefined : ({ data }) => readCode(data)}
            onMountError={() => { setCameraError(true); setCameraEnabled(false); }}
          />
        )}
        <View pointerEvents="none" style={styles.guide}>
          <View style={styles.shade} />
          <View style={styles.guideRow}>
            <View style={styles.shade} />
            <View style={styles.frame}>
              {!live && (
                <View style={styles.barcodeCard}>
                  <Image source={require('../../../assets/tracking/sample-code128.png')} resizeMode="contain" style={styles.barcode} />
                  <Text style={styles.sampleCode}>{sampleCode}</Text>
                </View>
              )}
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
            </View>
            <View style={styles.shade} />
          </View>
          <View style={styles.shade} />
        </View>
        <View style={styles.actions}>
          <Text accessibilityLiveRegion="polite" style={styles.instructions}>
            {cameraError ? 'Chưa mở được camera. Bạn có thể thử lại hoặc dùng mã mẫu.' : live ? 'Đặt mã vạch hoặc mã QR vào trong khung.' : 'Bật camera để quét mã vạch hoặc mã QR trên kiện hàng.'}
          </Text>
          {!live && (
            <AuthButton
              label={permission?.canAskAgain === false && !permission.granted ? 'Mở cài đặt camera' : 'Bật camera'}
              disabled={!permission}
              onPress={() => void enableCamera()}
            />
          )}
          <Pressable accessibilityRole="button" onPress={() => readCode(sampleCode)} style={styles.demoButton}>
            <Text style={styles.demoLabel}>Thử mã mẫu</Text>
          </Pressable>
        </View>
      </View>

      <Modal visible={!!code} transparent animationType="fade" onRequestClose={reset}>
        <SafeAreaView style={styles.overlay}>
          <Pressable accessibilityRole="button" accessibilityLabel="Đóng kết quả quét" onPress={reset} style={StyleSheet.absoluteFill} />
          <View accessibilityViewIsModal style={styles.sheet}>
            <View style={styles.handle} />
            <Text accessibilityRole="header" style={styles.title}>{shipment ? 'Quét mã thành công' : 'Không tìm thấy vận đơn'}</Text>
            <View style={styles.result}>
              <View style={styles.resultIcon}><Ionicons name={shipment ? 'cube-outline' : 'search-outline'} size={24} color={colors.accent} /></View>
              <View style={homeStyles.grow}>
                <Text style={homeStyles.rowTitle}>{code}</Text>
                <Text style={homeStyles.rowSubtitle}>{shipment ? shipment.shop : 'Kiểm tra mã trên kiện hàng rồi quét lại.'}</Text>
                {shipment && <ShipmentStatusPill status={shipment.status} />}
              </View>
            </View>
            <AuthButton label={shipment ? 'Xem hành trình' : 'Quét lại'} onPress={shipment ? () => onOpen(shipment) : reset} />
            {shipment && <Pressable accessibilityRole="button" onPress={reset} style={styles.retry}><Text style={homeStyles.link}>Quét lại</Text></Pressable>}
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, backgroundColor: '#273138' },
  guide: { ...StyleSheet.absoluteFill, bottom: 110 },
  shade: { flex: 1, backgroundColor: '#151D2670' },
  guideRow: { flexDirection: 'row' },
  frame: { width: '78%', maxWidth: 340, aspectRatio: 1.32, alignItems: 'center', justifyContent: 'center' },
  corner: { position: 'absolute', width: 44, height: 44, borderColor: '#48DBC1' },
  topLeft: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 17 },
  topRight: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 17 },
  bottomLeft: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 17 },
  bottomRight: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 17 },
  barcodeCard: { width: '100%', height: '100%', justifyContent: 'center', paddingHorizontal: 28, paddingVertical: 24, backgroundColor: '#FFFFFF', borderRadius: 17, gap: 10 },
  barcode: { height: '58%', width: '100%' },
  sampleCode: { color: colors.ink, fontSize: 14, fontWeight: '700', letterSpacing: 2, textAlign: 'center' },
  actions: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 18, paddingTop: 14, paddingBottom: 12, backgroundColor: '#19242CCF', gap: 8 },
  instructions: { textAlign: 'center', color: '#FFFFFF', fontSize: 14, lineHeight: 20 },
  demoButton: { minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  demoLabel: { color: '#A9F4E4', fontSize: 14, fontWeight: '800' },
  overlay: { flex: 1, backgroundColor: '#111E27A6', justifyContent: 'flex-end' },
  sheet: { width: '100%', maxWidth: 540, alignSelf: 'center', backgroundColor: '#FFFFFF', borderTopLeftRadius: 25, borderTopRightRadius: 25, paddingHorizontal: 19, paddingBottom: 12, paddingTop: 8, gap: 13 },
  handle: { height: 4, width: 34, backgroundColor: '#C9DBD5', borderRadius: 4, alignSelf: 'center' },
  title: { color: colors.ink, fontSize: 19, fontWeight: '800', textAlign: 'center' },
  result: { flexDirection: 'row', alignItems: 'center', padding: 11, gap: 11, borderRadius: 16, borderWidth: 1, borderColor: colors.line },
  resultIcon: { width: 45, height: 45, borderRadius: 16, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  retry: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});
