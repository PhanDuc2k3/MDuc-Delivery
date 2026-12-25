import { Ionicons } from '@react-native-vector-icons/ionicons';
import * as ImagePicker from 'expo-image-picker';
import { type ComponentRef, useRef, useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { type PreviewShipment } from '../home/homePreview';
import { colors, styles as homeStyles } from '../home/homeStyles';
import { type CourierMessage, courierGreeting, courierName } from './shipmentJourneyPreview';

export function showCourierCallPreview() {
  Alert.alert('Gọi nhân viên giao nhận', 'Đây là bản xem thử cuộc gọi với nhân viên giao nhận.');
}

export function CourierChat({ shipment, messages, onSend, onBack }: {
  shipment: PreviewShipment;
  messages: readonly CourierMessage[];
  onSend: (message: CourierMessage) => void;
  onBack: () => void;
}) {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [draft, setDraft] = useState('');
  const [imageUri, setImageUri] = useState<string>();
  const [picking, setPicking] = useState(false);
  const [attachmentError, setAttachmentError] = useState(false);
  const canSend = draft.trim().length > 0 || !!imageUri;

  async function pickPhoto() {
    setPicking(true);
    setAttachmentError(false);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
      if (!result.canceled) setImageUri(result.assets[0].uri);
    } catch {
      setAttachmentError(true);
    } finally {
      setPicking(false);
    }
  }

  function send() {
    if (!canSend) return;
    const time = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false });
    onSend({ text: draft.trim(), imageUri, time });
    setDraft('');
    setImageUri(undefined);
    setAttachmentError(false);
  }

  return (
    <KeyboardAvoidingView style={homeStyles.grow} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={homeStyles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Quay lại" onPress={onBack} style={homeStyles.iconButton}>
          <Ionicons name="arrow-back" size={22} color={colors.ink} />
        </Pressable>
        <View style={homeStyles.grow}>
          <Text accessibilityRole="header" style={homeStyles.name}>{courierName}</Text>
          <Text style={homeStyles.rowSubtitle}>{shipment.code} · Chat mẫu</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Gọi nhân viên giao nhận" onPress={showCourierCallPreview} style={homeStyles.iconButton}>
          <Ionicons name="call-outline" size={21} color={colors.accent} />
        </Pressable>
      </View>
      <ScrollView
        ref={scroll}
        contentContainerStyle={homeStyles.content}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}
      >
        <Text style={styles.dayLabel}>Hôm nay</Text>
        <Bubble message={{ text: `Chào bạn, mình là ${courierName}. Mình phụ trách vận đơn ${shipment.code}.`, time: '08:40' }} />
        <Bubble message={{ text: 'Chào An, nhờ bạn cập nhật tình trạng kiện giúp mình nhé.', time: '08:41' }} outgoing />
        <Bubble message={{ text: courierGreeting(shipment.status), time: '08:42' }} />
        {messages.map((message, index) => <Bubble key={index} message={message} outgoing />)}
      </ScrollView>
      <View style={styles.footer}>
        {imageUri && (
          <View style={styles.attachment}>
            <Image accessibilityLabel="Ảnh đã chọn" source={{ uri: imageUri }} style={styles.thumbnail} />
            <Pressable accessibilityRole="button" accessibilityLabel="Bỏ ảnh đính kèm" onPress={() => setImageUri(undefined)} style={styles.composerIcon}>
              <Ionicons name="close-circle-outline" size={21} color={colors.muted} />
            </Pressable>
          </View>
        )}
        {attachmentError && <Text accessibilityLiveRegion="polite" style={homeStyles.rowSubtitle}>Chưa mở được thư viện ảnh.</Text>}
        <View style={styles.composer}>
          <View style={styles.field}>
            <TextInput
              accessibilityLabel="Tin nhắn"
              placeholder="Nhập tin nhắn…"
              placeholderTextColor={colors.muted}
              value={draft}
              onChangeText={setDraft}
              maxLength={500}
              multiline
              style={styles.input}
            />
            <Pressable accessibilityRole="button" accessibilityLabel="Đính kèm ảnh" accessibilityState={{ disabled: picking }} disabled={picking} onPress={() => void pickPhoto()} style={styles.composerIcon}>
              <Ionicons name="image-outline" size={21} color={colors.accent} />
            </Pressable>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Gửi tin nhắn mẫu" accessibilityState={{ disabled: !canSend }} disabled={!canSend} onPress={send} style={[styles.send, !canSend && styles.sendDisabled]}>
            <Ionicons name="send" size={19} color={canSend ? '#FFFFFF' : colors.muted} />
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

function Bubble({ message, outgoing = false }: { message: CourierMessage; outgoing?: boolean }) {
  return (
    <View style={[styles.bubble, outgoing && styles.outgoing]}>
      {!!message.imageUri && <Image accessibilityLabel="Ảnh trong tin nhắn" source={{ uri: message.imageUri }} style={styles.photo} />}
      {!!message.text && <Text style={[styles.message, outgoing && styles.outgoingText]}>{message.text}</Text>}
      <Text style={[styles.time, outgoing && styles.outgoingText]}>{message.time}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  dayLabel: { alignSelf: 'center', color: colors.muted, backgroundColor: colors.field, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5, fontSize: 12, fontWeight: '700', overflow: 'hidden' },
  bubble: { alignSelf: 'flex-start', maxWidth: '84%', backgroundColor: colors.field, borderRadius: 16, borderBottomLeftRadius: 5, paddingHorizontal: 12, paddingVertical: 9, gap: 5 },
  outgoing: { alignSelf: 'flex-end', backgroundColor: colors.accent, borderBottomLeftRadius: 16, borderBottomRightRadius: 5 },
  message: { fontSize: 14, lineHeight: 20, color: colors.ink },
  outgoingText: { color: '#FFFFFF' },
  time: { alignSelf: 'flex-end', color: colors.muted, fontSize: 11 },
  photo: { width: 170, height: 120, borderRadius: 10, backgroundColor: colors.mint },
  footer: { width: '100%', maxWidth: 540, alignSelf: 'center', paddingHorizontal: 15, paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.line, gap: 6 },
  attachment: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  thumbnail: { width: 55, height: 46, borderRadius: 8 },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  field: { flex: 1, flexDirection: 'row', alignItems: 'center', minHeight: 47, backgroundColor: colors.field, borderRadius: 17, paddingLeft: 12 },
  input: { flex: 1, minHeight: 46, maxHeight: 105, color: colors.ink, fontSize: 15, paddingVertical: 8 },
  composerIcon: { width: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  send: { width: 47, height: 47, alignItems: 'center', justifyContent: 'center', borderRadius: 24, backgroundColor: colors.accent },
  sendDisabled: { backgroundColor: colors.field },
});
