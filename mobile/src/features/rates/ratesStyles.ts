import { StyleSheet } from 'react-native';

import { colors as homeColors } from '../home/homeStyles';

export const colors = { ...homeColors, teal: '#14AC92', field: '#F5F8F7', error: '#A52D27' };

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    width: '100%', maxWidth: 540, alignSelf: 'center', flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 12, paddingTop: 8, paddingBottom: 14, gap: 6,
  },
  iconButton: { width: 44, height: 48, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 22, fontWeight: '800', color: colors.ink },
  content: { width: '100%', maxWidth: 540, alignSelf: 'center', paddingHorizontal: 20, paddingBottom: 24 },
  addressRow: { flexDirection: 'row', gap: 10 },
  routeColumn: { width: 27, alignItems: 'center' },
  routeIcon: { height: 50, justifyContent: 'center' },
  routeLine: {
    flex: 1, minHeight: 18, width: 1, marginTop: -7, marginBottom: -7,
    borderLeftWidth: 1, borderColor: '#91BCB2', borderStyle: 'dashed',
  },
  grow: { flex: 1 },
  field: {
    flexDirection: 'row', alignItems: 'center', borderRadius: 13, borderWidth: 1,
    borderColor: 'transparent', backgroundColor: colors.field, minHeight: 50,
  },
  fieldFocused: { backgroundColor: '#EAF8F4', borderColor: '#66BDAF' },
  fieldInvalid: { borderColor: colors.error },
  input: { flex: 1, minHeight: 48, paddingHorizontal: 13, paddingVertical: 9, color: colors.ink, fontSize: 15 },
  suggestions: {
    marginTop: 5, paddingHorizontal: 10, backgroundColor: '#FFFFFF', borderRadius: 13,
    borderWidth: 1, borderColor: colors.line, boxShadow: '0px 5px 16px #11443913',
  },
  suggestion: { flexDirection: 'row', gap: 8, alignItems: 'center', minHeight: 44, padding: 7 },
  suggestionDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  suggestionText: { flex: 1, color: colors.ink, fontSize: 14 },
  pickupRow: { paddingBottom: 15 },
  error: { color: colors.error, fontSize: 13, marginTop: 5 },
  weightSection: { marginTop: 20, paddingTop: 17, borderTopWidth: 1, borderTopColor: colors.line, gap: 8 },
  label: { color: colors.ink, fontSize: 16, fontWeight: '700' },
  weightField: { paddingLeft: 14, paddingRight: 16 },
  unit: { color: colors.muted, fontSize: 14 },
  checkButton: {
    backgroundColor: '#11715F', alignItems: 'center', justifyContent: 'center',
    borderRadius: 28, minHeight: 52, marginTop: 18, paddingVertical: 10, paddingHorizontal: 14,
  },
  checkButtonReady: { backgroundColor: '#087F6B', boxShadow: '0px 5px 13px #0B99784D' },
  checkButtonPressed: { backgroundColor: '#07594C' },
  checkText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800', textAlign: 'center' },
  pressed: { backgroundColor: colors.mint },
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#101B27AE' },
  backdrop: StyleSheet.absoluteFill,
  sheet: {
    width: '100%', maxWidth: 540, maxHeight: '86%', alignSelf: 'center', backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 29, borderTopRightRadius: 29,
  },
  handle: { alignSelf: 'center', height: 4, width: 34, borderRadius: 2, marginTop: 8, backgroundColor: '#C9D9D5' },
  sheetHeader: { minHeight: 57, justifyContent: 'center', marginHorizontal: 20, borderBottomWidth: 1, borderBottomColor: colors.line },
  sheetTitle: { color: colors.ink, fontWeight: '800', fontSize: 21, textAlign: 'center', marginHorizontal: 44, marginVertical: 8 },
  closeButton: { position: 'absolute', right: -4, width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  sheetContent: { paddingHorizontal: 20, paddingBottom: 17, gap: 12 },
  summary: {
    flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 17,
    borderBottomWidth: 1, borderBottomColor: colors.line,
  },
  summaryAddress: { color: colors.ink, fontWeight: '700', fontSize: 14 },
  summaryLabel: { color: colors.muted, fontSize: 12, marginTop: 4 },
  destination: { textAlign: 'right' },
  service: {
    flexDirection: 'row', alignItems: 'center', gap: 11, padding: 11,
    borderRadius: 16, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EFF5F2',
    boxShadow: '0px 4px 13px #1144390F',
  },
  serviceIcon: {
    width: 48, height: 48, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.mint, borderRadius: 17,
  },
  serviceName: { color: colors.ink, fontSize: 15, fontWeight: '800' },
  amount: { color: colors.accent, fontSize: 15, fontWeight: '800', flexShrink: 1, textAlign: 'right' },
  disclaimer: { color: colors.muted, fontSize: 12, textAlign: 'center' },
});
