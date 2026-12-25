import { Ionicons } from '@react-native-vector-icons/ionicons';
import * as Clipboard from 'expo-clipboard';
import { Directory, File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { authColors } from '../auth/AuthLayout';
import { confirmationStyles as layout } from './confirmationStyles';
import { styles } from './makeOrderStyles';
import { getBarcodeRuns, getReceiptSections, type OrderReceipt, receiptNotice } from './orderReceipt';
import { renderReceiptHtml } from './receiptHtml';

const actions = [
  { id: 'share', label: 'Chia sẻ biên nhận', icon: 'share-social-outline' },
  { id: 'save', label: 'Lưu PDF', icon: 'download-outline' },
  { id: 'print', label: 'In biên nhận', icon: 'print-outline' },
] as const;

export function ReceiptSections({ sections }: { sections: ReturnType<typeof getReceiptSections> }) {
  return sections.map(({ title, rows }) => (
    <View key={title} style={layout.section}>
      <Text accessibilityRole="header" style={layout.sectionTitle}>{title}</Text>
      {rows.map(({ label, value }) => (
        <View key={label} style={layout.dataRow}>
          <Text style={layout.dataLabel}>{label}</Text>
          <Text style={layout.dataValue}>{value}</Text>
        </View>
      ))}
    </View>
  ));
}

export function OrderReceiptScreen({ receipt, onBack }: { receipt: OrderReceipt; onBack: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const actionRunning = useRef(false);
  const pdfData = useRef<string | null>(null);

  const back = useCallback(() => {
    if (menuOpen) setMenuOpen(false);
    else if (!actionRunning.current) onBack();
  }, [menuOpen, onBack]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      back();
      return true;
    });
    return () => subscription.remove();
  }, [back]);

  async function runAction(action: typeof actions[number]['id']) {
    if (actionRunning.current) return;
    actionRunning.current = true;
    setMenuOpen(false);
    setBusy(true);
    setFeedback('');

    try {
      if (action === 'print') {
        await Print.printAsync({ html: renderReceiptHtml(receipt) });
        return;
      }
      if (action === 'share' && !await Sharing.isAvailableAsync()) {
        setFeedback('Thiết bị này chưa hỗ trợ chia sẻ tệp.');
        return;
      }

      const filename = `Bien-nhan-${receipt.id}.pdf`;
      const directory = action === 'save' ? await Directory.pickDirectoryAsync() : null;
      if (!pdfData.current) {
        const { base64 } = await Print.printToFileAsync({ html: renderReceiptHtml(receipt), base64: true });
        if (!base64) {
          setFeedback('Chưa tạo được PDF biên nhận. Hãy thử lại.');
          return;
        }
        pdfData.current = base64;
      }

      if (directory) {
        const destination = directory.createFile(filename, 'application/pdf');
        await destination.write(pdfData.current, { encoding: 'base64' });
        setFeedback(`Đã lưu ${destination.name}.`);
      } else {
        const file = new File(Paths.cache, filename);
        await file.write(pdfData.current, { encoding: 'base64' });
        await Sharing.shareAsync(file.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: 'Chia sẻ biên nhận' });
      }
    } catch (error) {
      if (!(error instanceof Error && /cancelled|canceled|did not complete printing/i.test(error.message))) {
        const verb = action === 'save' ? 'lưu' : action === 'print' ? 'in' : 'chia sẻ';
        setFeedback(`Chưa thể ${verb} biên nhận. Hãy thử lại.`);
      }
    } finally {
      actionRunning.current = false;
      setBusy(false);
    }
  }

  async function copyCode() {
    try {
      const copied = await Clipboard.setStringAsync(receipt.id);
      setFeedback(copied ? 'Đã sao chép mã biên nhận.' : 'Chưa sao chép được mã biên nhận.');
    } catch {
      setFeedback('Chưa sao chép được mã biên nhận.');
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Quay lại" onPress={back} style={styles.iconButton}>
          <Ionicons name="arrow-back" color={authColors.ink} size={23} />
        </Pressable>
        <Text accessibilityRole="header" style={styles.title}>Biên nhận điện tử</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Tùy chọn biên nhận" accessibilityState={{ expanded: menuOpen, disabled: busy }}
          disabled={busy} onPress={() => setMenuOpen(true)} style={styles.iconButton}>
          <Ionicons name="ellipsis-horizontal-circle-outline" color={authColors.ink} size={23} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.form}>
        <View style={layout.barcodeCard}>
          <View importantForAccessibility="no-hide-descendants" style={layout.barcode}>
            <View style={{ flex: 10 }} />
            {getBarcodeRuns(receipt.id).map(({ dark, width }, index) => (
              <View key={index} style={[{ flex: width }, dark && layout.bar]} />
            ))}
            <View style={{ flex: 10 }} />
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={`Sao chép mã biên nhận ${receipt.id}`} onPress={() => void copyCode()} style={layout.codeButton}>
            <Text style={layout.receiptCode}>{receipt.id}</Text>
            <Ionicons name="copy-outline" color={authColors.accent} size={17} />
          </Pressable>
        </View>
        <ReceiptSections sections={getReceiptSections(receipt)} />
        <Text style={layout.muted}>{receiptNotice}</Text>
      </ScrollView>

      {(busy || !!feedback) && <Text accessibilityLiveRegion="polite" style={layout.feedback}>{busy ? 'Đang xử lý biên nhận…' : feedback}</Text>}

      {menuOpen && (
        <View style={layout.menuLayer}>
          <Pressable accessible={false} style={layout.menuBackdrop} onPress={() => setMenuOpen(false)} />
          <View pointerEvents="box-none" style={layout.menuAnchor}>
            <View accessibilityViewIsModal style={layout.menu}>
              {actions.map(({ id, label, icon }) => (
                <Pressable key={id} accessibilityRole="button" onPress={() => void runAction(id)}
                  style={({ pressed }) => [layout.menuAction, pressed && styles.pressed]}>
                  <Ionicons name={icon} color={authColors.accent} size={18} />
                  <Text style={layout.menuText}>{label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}
