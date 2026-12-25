import { StyleSheet } from 'react-native';

import { colors as homeColors } from '../home/homeStyles';

export const colors = { ...homeColors, white: '#FFFFFF' };

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  header: {
    width: '100%', maxWidth: 640, minHeight: 58, alignSelf: 'center', flexDirection: 'row',
    alignItems: 'center', paddingHorizontal: 7, gap: 2,
  },
  title: { flex: 1, color: colors.ink, fontSize: 19, fontWeight: '800', paddingVertical: 7 },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1 },
  grow: { flex: 1 },
  mapFooter: {
    position: 'absolute', bottom: 15, paddingHorizontal: 16, width: '100%', maxWidth: 640, alignSelf: 'center',
    flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8,
  },
  mapLegend: {
    flexShrink: 1, overflow: 'hidden', backgroundColor: colors.white, color: colors.muted, fontSize: 12,
    fontWeight: '700', borderRadius: 14, paddingHorizontal: 9, paddingVertical: 6,
  },
  listButton: {
    flexShrink: 1, flexDirection: 'row', minHeight: 46, alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 8, paddingHorizontal: 13, borderRadius: 24, backgroundColor: colors.white,
    boxShadow: '0px 3px 13px #11443926',
  },
  listButtonText: { flexShrink: 1, color: colors.accent, fontWeight: '800', fontSize: 13 },
  sheet: {
    position: 'absolute', bottom: 0, width: '100%', maxWidth: 540, maxHeight: '76%', alignSelf: 'center',
    paddingHorizontal: 18, paddingBottom: 6, borderTopLeftRadius: 27, borderTopRightRadius: 27,
    backgroundColor: colors.white, boxShadow: '0px -5px 19px #1144391F',
  },
  handle: { alignSelf: 'center', width: 34, height: 4, marginTop: 8, borderRadius: 2, backgroundColor: '#C9D9D5' },
  sheetHeader: { minHeight: 53, justifyContent: 'center', borderBottomWidth: 1, borderBottomColor: colors.line },
  sheetTitle: { textAlign: 'center', marginHorizontal: 45, paddingVertical: 8, color: colors.ink, fontSize: 17, fontWeight: '800' },
  sheetClose: { position: 'absolute', right: -5, alignSelf: 'flex-end' },
  searchField: {
    flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 46, marginTop: 12, marginBottom: 4,
    paddingLeft: 12, borderRadius: 13, backgroundColor: colors.field,
  },
  searchInput: { flex: 1, minHeight: 44, paddingVertical: 8, paddingRight: 8, color: colors.ink, fontSize: 14 },
  listContent: { paddingBottom: 8 },
  centerRow: {
    flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 61, paddingVertical: 9, paddingHorizontal: 2,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line,
  },
  centerName: { color: colors.ink, fontSize: 14, fontWeight: '800' },
  hint: { color: colors.muted, fontSize: 12, marginTop: 3 },
  distance: { color: colors.accent, fontSize: 13, fontWeight: '800', maxWidth: '27%', textAlign: 'right' },
  empty: { paddingVertical: 23, color: colors.muted, textAlign: 'center', fontSize: 14 },
  pressed: { backgroundColor: colors.mint },
  details: { alignItems: 'center', gap: 8, paddingTop: 14, paddingBottom: 9 },
  badge: { width: 62, height: 62, borderRadius: 31, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  detailName: { color: colors.ink, fontSize: 19, fontWeight: '800', textAlign: 'center' },
  address: { color: colors.muted, fontSize: 13, textAlign: 'center' },
  detailMetadata: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 13, rowGap: 6, marginTop: 2, marginBottom: 3 },
  metadataItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metadataText: { flexShrink: 1, color: colors.muted, fontSize: 12, fontWeight: '600' },
  contact: {
    width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, minHeight: 47,
    borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.line,
  },
  actions: { flexDirection: 'row', width: '100%', gap: 9, paddingTop: 4, paddingBottom: 9 },
  actionButton: {
    minHeight: 47, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 11, paddingVertical: 9, borderRadius: 26, backgroundColor: '#087F6B',
  },
  secondaryButton: { backgroundColor: colors.mint },
  actionPressed: { opacity: 0.8 },
  actionLabel: { color: colors.white, fontSize: 14, fontWeight: '800', textAlign: 'center' },
  secondaryLabel: { color: colors.accent },
  directions: {
    width: '100%', maxWidth: 540, alignSelf: 'center', gap: 10, padding: 12,
    backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.line,
  },
  directionInfo: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  directionIcon: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.mint, borderRadius: 16 },
});
