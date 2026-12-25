import { Ionicons } from '@react-native-vector-icons/ionicons';
import * as ImagePicker from 'expo-image-picker';
import { type ComponentRef, type ReactNode, useRef, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, styles as homeStyles } from '../features/home/homeStyles';

export type ChatMessage = { text: string; imageUris?: string[]; time: string };
export type ChatEntry = ChatMessage & { outgoing?: boolean; dayLabel?: string };

export function ChatConversation({ header, messages, onSend, maxPhotos = 1 }: {
  header: ReactNode;
  messages: readonly ChatEntry[];
  onSend: (message: ChatMessage) => void;
  maxPhotos?: number;
}) {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [draft, setDraft] = useState('');
  const [imageUris, setImageUris] = useState<string[]>([]);
  const [focused, setFocused] = useState(false);
  const [picking, setPicking] = useState(false);
  const [attachmentError, setAttachmentError] = useState(false);
  const canSend = draft.trim().length > 0 || imageUris.length > 0;

  async function pickPhoto() {
    if (picking || imageUris.length >= maxPhotos) return;
    setPicking(true);
    setAttachmentError(false);
    try {
      const available = maxPhotos - imageUris.length;
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.6,
        allowsMultipleSelection: available > 1,
        selectionLimit: available,
      });
      if (!result.canceled) {
        setImageUris((previous) => [...new Set([...previous, ...result.assets.map(({ uri }) => uri)])].slice(0, maxPhotos));
      }
    } catch {
      setAttachmentError(true);
    } finally {
      setPicking(false);
    }
  }

  function send() {
    if (!canSend) return;
    const time = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false });
    onSend({ text: draft.trim(), imageUris: imageUris.length ? imageUris : undefined, time });
    setDraft('');
    setImageUris([]);
    setAttachmentError(false);
  }

  return (
    <KeyboardAvoidingView style={homeStyles.grow} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {header}
      <ScrollView
        ref={scroll}
        contentContainerStyle={homeStyles.content}
        keyboardShouldPersistTaps="handled"
        onLayout={() => scroll.current?.scrollToEnd({ animated: false })}
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}
      >
        {messages.map(({ outgoing, text, imageUris: photos, time, dayLabel = 'Hôm nay' }, index) => {
          const previousDay = index > 0 ? messages[index - 1].dayLabel ?? 'Hôm nay' : undefined;
          return (
            <View key={index} style={styles.entry}>
              {dayLabel !== previousDay && <Text style={styles.dayLabel}>{dayLabel}</Text>}
              <View style={[styles.bubble, outgoing && styles.outgoing]}>
                {photos && (
                  <View style={styles.photos}>
                    {photos.map((uri) => <Image key={uri} accessibilityLabel="Ảnh trong tin nhắn" source={{ uri }} style={photos.length === 1 ? styles.photo : styles.photoTile} />)}
                  </View>
                )}
                {!!text && <Text style={[styles.message, outgoing && styles.outgoingText]}>{text}</Text>}
                <Text style={[styles.time, outgoing && styles.outgoingText]}>{time}</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
      <View style={styles.footer}>
        {imageUris.length > 0 && (
          <ScrollView horizontal keyboardShouldPersistTaps="handled" contentContainerStyle={styles.attachments}>
            {imageUris.map((uri, index) => (
              <View key={uri} style={styles.attachment}>
                <Image accessibilityLabel={`Ảnh đã chọn ${index + 1}`} source={{ uri }} style={styles.thumbnail} />
                <Pressable accessibilityRole="button" accessibilityLabel={`Bỏ ảnh đính kèm ${index + 1}`}
                  onPress={() => setImageUris((previous) => previous.filter((photo) => photo !== uri))}
                  style={styles.removePhoto}>
                  <Ionicons name="close-circle" size={21} color={colors.ink} />
                </Pressable>
              </View>
            ))}
          </ScrollView>
        )}
        {attachmentError && <Text accessibilityLiveRegion="polite" style={homeStyles.rowSubtitle}>Chưa mở được thư viện ảnh.</Text>}
        <View style={styles.composer}>
          <View style={[styles.field, focused && styles.fieldFocused]}>
            <TextInput
              accessibilityLabel="Tin nhắn"
              placeholder="Nhập tin nhắn…"
              placeholderTextColor={colors.muted}
              value={draft}
              onChangeText={setDraft}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              maxLength={500}
              multiline
              style={styles.input}
            />
            <Pressable accessibilityRole="button" accessibilityLabel="Đính kèm ảnh"
              disabled={picking || imageUris.length >= maxPhotos}
              accessibilityState={{ disabled: picking || imageUris.length >= maxPhotos }}
              onPress={() => void pickPhoto()} style={styles.composerIcon}>
              <Ionicons name="image-outline" size={21} color={imageUris.length >= maxPhotos ? colors.muted : colors.accent} />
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
  entry: { gap: 10 },
  dayLabel: { alignSelf: 'center', color: colors.muted, backgroundColor: colors.field, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5, fontSize: 12, fontWeight: '700', overflow: 'hidden' },
  bubble: { alignSelf: 'flex-start', maxWidth: '84%', backgroundColor: colors.field, borderRadius: 16, borderBottomLeftRadius: 5, paddingHorizontal: 12, paddingVertical: 9, gap: 5 },
  outgoing: { alignSelf: 'flex-end', backgroundColor: colors.accent, borderBottomLeftRadius: 16, borderBottomRightRadius: 5 },
  message: { fontSize: 14, lineHeight: 20, color: colors.ink },
  outgoingText: { color: '#FFFFFF' },
  time: { alignSelf: 'flex-end', color: colors.muted, fontSize: 11 },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  photo: { width: 170, maxWidth: '100%', height: 120, borderRadius: 10, backgroundColor: colors.mint },
  photoTile: { width: 100, height: 100, borderRadius: 10, backgroundColor: colors.mint },
  footer: { width: '100%', maxWidth: 540, alignSelf: 'center', paddingHorizontal: 15, paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.line, gap: 6 },
  attachments: { gap: 8 },
  attachment: { flexDirection: 'row', alignItems: 'center', paddingLeft: 3, backgroundColor: colors.field, borderRadius: 10 },
  thumbnail: { width: 55, height: 42, borderRadius: 8 },
  removePhoto: { width: 44, minHeight: 46, alignItems: 'center', justifyContent: 'center' },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  field: { flex: 1, flexDirection: 'row', alignItems: 'center', minHeight: 47, backgroundColor: colors.field, borderRadius: 17, paddingLeft: 12, borderWidth: 1, borderColor: colors.field },
  fieldFocused: { backgroundColor: colors.mint, borderColor: colors.accent },
  input: { flex: 1, minHeight: 46, maxHeight: 105, color: colors.ink, fontSize: 15, paddingVertical: 8 },
  composerIcon: { width: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  send: { width: 47, height: 47, alignItems: 'center', justifyContent: 'center', borderRadius: 24, backgroundColor: colors.accent },
  sendDisabled: { backgroundColor: colors.field },
});
