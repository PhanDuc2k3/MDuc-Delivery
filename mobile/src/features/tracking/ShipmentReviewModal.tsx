import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthButton } from '../auth/AuthLayout';
import { colors, styles as homeStyles } from '../home/homeStyles';

export type ShipmentReview = { rating: number; note: string };

export function ShipmentReviewModal({ initialReview, onCancel, onSave }: {
  initialReview?: ShipmentReview;
  onCancel: () => void;
  onSave: (review: ShipmentReview) => void;
}) {
  const [rating, setRating] = useState(initialReview?.rating ?? 0);
  const [note, setNote] = useState(initialReview?.note ?? '');

  return (
    <Modal transparent animationType="fade" onRequestClose={onCancel}>
      <SafeAreaView style={styles.overlay}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={homeStyles.grow}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.layout}>
            <View accessibilityViewIsModal style={styles.dialog}>
              <View style={styles.icon}>
                <Ionicons name="pencil" size={29} color="#FFFFFF" />
              </View>
              <Text accessibilityRole="header" style={styles.title}>Giao hàng hoàn tất</Text>
              <Text style={styles.description}>Bạn đánh giá trải nghiệm giao nhận thế nào?</Text>
              <View accessibilityRole="radiogroup" style={styles.stars}>
                {[1, 2, 3, 4, 5].map((value) => (
                  <Pressable key={value} accessibilityRole="radio" accessibilityLabel={`${value} sao`} accessibilityState={{ checked: rating === value }} onPress={() => setRating(value)} style={styles.star}>
                    <Ionicons name={value <= rating ? 'star' : 'star-outline'} size={25} color={colors.accent} />
                  </Pressable>
                ))}
              </View>
              <TextInput
                accessibilityLabel="Nhận xét"
                placeholder="Nhận xét (không bắt buộc)"
                placeholderTextColor={colors.muted}
                value={note}
                onChangeText={setNote}
                multiline
                maxLength={300}
                style={styles.input}
              />
              <AuthButton label="Lưu đánh giá mẫu" disabled={!rating} onPress={() => onSave({ rating, note: note.trim() })} />
              <Pressable accessibilityRole="button" onPress={onCancel} style={styles.cancel}><Text style={homeStyles.link}>Hủy</Text></Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: '#14242CA6' },
  layout: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  dialog: { width: '100%', maxWidth: 365, backgroundColor: '#FFFFFF', borderRadius: 23, padding: 18, gap: 11 },
  icon: { alignSelf: 'center', width: 69, height: 69, borderRadius: 35, backgroundColor: colors.accent, borderWidth: 5, borderColor: '#B6E9DB', alignItems: 'center', justifyContent: 'center' },
  title: { color: colors.accent, textAlign: 'center', fontSize: 20, fontWeight: '800' },
  description: { color: colors.muted, textAlign: 'center', fontSize: 14, lineHeight: 20 },
  stars: { flexDirection: 'row', justifyContent: 'center', alignSelf: 'center', width: '100%', maxWidth: 270 },
  star: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  input: { backgroundColor: colors.field, borderRadius: 13, minHeight: 60, maxHeight: 116, paddingHorizontal: 12, paddingVertical: 10, color: colors.ink, fontSize: 14, textAlignVertical: 'top' },
  cancel: { minHeight: 44, borderRadius: 22, backgroundColor: colors.mint, justifyContent: 'center', alignItems: 'center' },
});
