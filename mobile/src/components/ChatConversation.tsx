import { Ionicons } from '@react-native-vector-icons/ionicons';
import * as ImagePicker from 'expo-image-picker';
import { type ComponentRef, type ReactNode, useRef, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, styles as homeStyles } from '../features/home/homeStyles';

export type ChatMessage = { text: string; imageUri?: string; time: string };
export type ChatEntry = ChatMessage & { outgoing?: boolean };

export function ChatConversation({ header, messages, onSend }: {
  header: ReactNode;
  messages: readonly ChatEntry[];
  onSend: (message: ChatMessage) => void;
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
      {header}
      <ScrollView
        ref={scroll}
        contentContainerStyle={homeStyles.content}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}
      >
        <Text style={styles.dayLabel}>Hôm nay</Text>
        {messages.map(({ outgoing, text, imageUri: photo, time }, index) => (
          <View key={index} style={[styles.bubble, outgoing && styles.outgoing]}>
            {!!photo && <Image accessibilityLabel="Ảnh trong tin nhắn" source={{ uri: photo }} style={styles.photo} />}
            {!!text && <Text style={[styles.message, outgoing && styles.outgoingText]}>{text}</Text>}
            <Text style={[styles.time, outgoing && styles.outgoingText]}>{time}</Text>
          </View>
        ))}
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
