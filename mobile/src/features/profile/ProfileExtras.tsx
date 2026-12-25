import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PreviewPortrait } from '../../components/PreviewPortrait';
import { type ProfileCopy } from './profileSettings';
import { type ProfileColors, profileStyles } from './profileStyles';

const friends = [
  { id: '101', name: 'Nguyễn An' },
  { id: '102', name: 'Trần Minh Châu' },
  { id: '103', name: 'Lê Quang Huy' },
  { id: '104', name: 'Phạm Ngọc Anh' },
  { id: '105', name: 'Võ Hoàng Nam' },
  { id: '106', name: 'Bùi Thanh Mai' },
  { id: '107', name: 'Đặng Đức Long' },
  { id: '108', name: 'Đỗ Minh Tâm' },
  { id: '109', name: 'Hồ Minh Đức' },
];

export function PrivacyDetails({ copy, colors }: { copy: ProfileCopy; colors: ProfileColors }) {
  return (
    <View style={styles.privacy}>
      <Text style={[styles.body, { color: colors.muted }]}>{copy.privacyIntro}</Text>
      {copy.privacySections.map(({ title, body }, index) => (
        <View key={title} style={[styles.privacySection, { borderTopColor: colors.line }]}>
          <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.ink }]}>
            {index + 1}. {title}
          </Text>
          <Text style={[styles.body, { color: colors.muted }]}>{body}</Text>
        </View>
      ))}
    </View>
  );
}

export function InviteFriendsList({ copy, colors, invitedIds, onInvite }: {
  copy: ProfileCopy;
  colors: ProfileColors;
  invitedIds: string[];
  onInvite: (id: string) => void;
}) {
  return (
    <View>
      <Text style={[styles.inviteNote, { color: colors.muted }]}>{copy.inviteNote}</Text>
      {friends.map(({ id, name }, index) => {
        const invited = invitedIds.includes(id);
        const label = invited ? copy.invited : copy.inviteAction;
        return (
          <View key={id} style={styles.friendRow}>
            <PreviewPortrait index={index} size={46} backgroundColor={colors.mint} />
            <View style={styles.friendDetails}>
              <Text style={[styles.friendName, { color: colors.ink }]}>{name}</Text>
              <Text style={[styles.phone, { color: colors.muted }]}>+84 9•• ••• {id}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${label}, ${name}`}
              accessibilityState={{ disabled: invited }}
              disabled={invited}
              onPress={() => onInvite(id)}
              style={({ pressed }) => [
                styles.inviteButton,
                { borderColor: invited ? colors.accent : colors.primary, backgroundColor: invited ? colors.background : colors.primary },
                pressed && profileStyles.pressed,
              ]}
            >
              <Text accessibilityLiveRegion="polite" style={[styles.inviteText, { color: invited ? colors.accent : '#FFFFFF' }]}>{label}</Text>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

export function ExitProfileSheet({ copy, colors, onCancel, onConfirm }: {
  copy: ProfileCopy;
  colors: ProfileColors;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal transparent animationType="slide" statusBarTranslucent navigationBarTranslucent onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <Pressable accessible={false} importantForAccessibility="no" style={StyleSheet.absoluteFill} onPress={onCancel} />
        <SafeAreaView edges={['bottom', 'left', 'right']} style={[styles.sheet, { backgroundColor: colors.background }]}
          accessibilityViewIsModal importantForAccessibility="yes">
          <ScrollView bounces={false} contentContainerStyle={styles.sheetContent}>
            <View style={[styles.sheetHeader, { borderBottomColor: colors.line }]}>
              <Text accessibilityRole="header" style={[styles.sheetTitle, { color: colors.danger }]}>{copy.exit}</Text>
            </View>
            <Text style={[styles.question, { color: colors.ink }]}>{copy.exitQuestion}</Text>
            <Text style={[styles.sheetNote, { color: colors.muted }]}>{copy.exitMessage}</Text>
            <View style={styles.sheetActions}>
              <Pressable accessibilityRole="button" onPress={onCancel}
                style={({ pressed }) => [profileStyles.button, styles.sheetButton, { backgroundColor: colors.mint }, pressed && profileStyles.pressed]}>
                <Text style={[profileStyles.buttonText, { color: colors.accent }]}>{copy.cancel}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={onConfirm}
                style={({ pressed }) => [profileStyles.button, styles.sheetButton, { backgroundColor: colors.primary }, pressed && profileStyles.pressed]}>
                <Text style={[profileStyles.buttonText, { color: '#FFFFFF' }]}>{copy.confirmExit}</Text>
              </Pressable>
            </View>
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  privacy: { paddingTop: 6, gap: 18 },
  privacySection: { gap: 8, borderTopWidth: 1, paddingTop: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '800', lineHeight: 23 },
  body: { fontSize: 14, lineHeight: 23 },
  inviteNote: { fontSize: 13, lineHeight: 19, marginBottom: 7 },
  friendRow: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 7 },
  friendDetails: { flex: 1, gap: 3 },
  friendName: { fontSize: 15, fontWeight: '700' },
  phone: { fontSize: 12 },
  inviteButton: { minHeight: 44, minWidth: 75, maxWidth: '38%', borderRadius: 22, borderWidth: 1, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 7 },
  inviteText: { textAlign: 'center', fontSize: 13, fontWeight: '700' },
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#101828A6' },
  sheet: { width: '100%', maxWidth: 540, maxHeight: '85%', alignSelf: 'center', borderTopLeftRadius: 30, borderTopRightRadius: 30 },
  sheetContent: { paddingTop: 18, paddingHorizontal: 20, paddingBottom: 16 },
  sheetHeader: { borderBottomWidth: 1, paddingBottom: 15, marginBottom: 17 },
  sheetTitle: { textAlign: 'center', fontSize: 20, fontWeight: '800' },
  question: { textAlign: 'center', fontSize: 16, fontWeight: '700', lineHeight: 23 },
  sheetNote: { textAlign: 'center', fontSize: 13, lineHeight: 19, marginTop: 7 },
  sheetActions: { flexDirection: 'row', gap: 10, marginTop: 19 },
  sheetButton: { flex: 1 },
});
