import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthButton } from '../auth/AuthLayout';
import { colors, styles as homeStyles } from '../home/homeStyles';

export function ShipmentIssueModal({ code, initialDescription, onCancel, onSave }: {
  code: string;
  initialDescription?: string;
  onCancel: () => void;
  onSave: (description: string) => void;
}) {
  const [description, setDescription] = useState(initialDescription ?? '');
  const trimmed = description.trim();

  return (
    <Modal transparent animationType="fade" onRequestClose={onCancel}>
      <SafeAreaView style={styles.overlay}>
        <KeyboardAvoidingView style={homeStyles.grow} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.frame}>
            <View accessibilityViewIsModal style={styles.panel}>
              <Text accessibilityRole="header" style={styles.title}>Báo cáo sự cố</Text>
              <Text style={styles.note}>Vận đơn {code}</Text>
              <TextInput accessibilityLabel="Mô tả sự cố" placeholder="Mô tả sự cố gặp phải"
                placeholderTextColor={colors.muted} multiline maxLength={500}
                value={description} onChangeText={setDescription} style={styles.input} />
              <Text style={styles.note}>Báo cáo được lưu trong phiên xem thử.</Text>
              <AuthButton label={initialDescription ? 'Cập nhật báo cáo' : 'Lưu báo cáo mẫu'}
                disabled={!trimmed} onPress={() => onSave(trimmed)} />
              <Pressable accessibilityRole="button" onPress={onCancel} style={styles.cancel}>
                <Text style={homeStyles.link}>Hủy</Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: '#14242CA6' },
  frame: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  panel: { width: '100%', maxWidth: 380, borderRadius: 23, padding: 19, gap: 11, backgroundColor: '#FFFFFF' },
  title: { color: colors.ink, fontSize: 20, fontWeight: '800' },
  note: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  input: { minHeight: 108, maxHeight: 175, textAlignVertical: 'top', padding: 12, borderRadius: 13, backgroundColor: colors.field, color: colors.ink, fontSize: 15 },
  cancel: { minHeight: 44, justifyContent: 'center', alignItems: 'center' },
});
