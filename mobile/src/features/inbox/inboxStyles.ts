import { StyleSheet } from 'react-native';

import { colors } from '../home/homeStyles';

export const inboxStyles = StyleSheet.create({
  header: {
    width: '100%', maxWidth: 540, alignSelf: 'center', minHeight: 62, paddingHorizontal: 16,
    flexDirection: 'row', alignItems: 'center', gap: 5,
  },
  brand: { width: 30, height: 30, marginRight: 6, marginLeft: 3, borderRadius: 10, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, color: colors.ink, fontSize: 20, fontWeight: '800' },
  iconButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  controls: { width: '100%', maxWidth: 540, alignSelf: 'center', paddingHorizontal: 20, paddingBottom: 11, gap: 10 },
  segmented: { flexDirection: 'row', gap: 10 },
  segment: { flex: 1, minHeight: 44, borderRadius: 24, borderWidth: 1, borderColor: colors.accent, paddingHorizontal: 9, paddingVertical: 6, alignItems: 'center', justifyContent: 'center' },
  segmentActive: { backgroundColor: colors.accent },
  segmentLabel: { color: colors.accent, fontSize: 14, fontWeight: '800', textAlign: 'center' },
  segmentLabelActive: { color: '#FFFFFF' },
  search: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.field, borderRadius: 15, minHeight: 46, paddingLeft: 12, paddingRight: 3, gap: 8 },
  searchInput: { flex: 1, minHeight: 44, color: colors.ink, paddingVertical: 8, fontSize: 15 },
  list: { width: '100%', maxWidth: 540, alignSelf: 'center', paddingHorizontal: 20, paddingBottom: 12 },
  thread: { flexDirection: 'row', alignItems: 'center', minHeight: 68, gap: 11, paddingVertical: 8, paddingHorizontal: 3, borderRadius: 14 },
  main: { flex: 1, gap: 4 },
  person: { color: colors.ink, fontSize: 15, fontWeight: '800' },
  preview: { color: colors.muted, fontSize: 13 },
  previewUnread: { color: colors.ink, fontWeight: '600' },
  threadMeta: { alignItems: 'flex-end', gap: 4 },
  time: { color: colors.muted, fontSize: 11 },
  unread: { minWidth: 20, minHeight: 20, borderRadius: 11, paddingHorizontal: 5, backgroundColor: colors.accent, justifyContent: 'center', alignItems: 'center' },
  unreadText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  callMeta: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  callType: { flexShrink: 1, fontSize: 12 },
  callBack: { backgroundColor: colors.mint },
  empty: { paddingTop: 42, alignItems: 'center', gap: 9 },
  emptyText: { color: colors.muted, fontSize: 14, textAlign: 'center' },
});
