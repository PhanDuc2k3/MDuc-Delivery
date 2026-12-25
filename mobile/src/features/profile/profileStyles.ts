import { StyleSheet } from 'react-native';

export const lightProfileColors = {
  background: '#FFFFFF',
  ink: '#172622',
  muted: '#546661',
  accent: '#087565',
  primary: '#087565',
  mint: '#E4F6F1',
  line: '#E6EEEB',
  field: '#F4F7F6',
  switchOff: '#BAC9C4',
  danger: '#B33646',
};

export const darkProfileColors: typeof lightProfileColors = {
  background: '#14201D',
  ink: '#F1F8F5',
  muted: '#AEC4BC',
  accent: '#67DAC0',
  primary: '#0B7765',
  mint: '#203D35',
  line: '#334B43',
  field: '#1E2F29',
  switchOff: '#536B63',
  danger: '#FFA5AE',
};

export type ProfileColors = typeof lightProfileColors;

export const profileStyles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    width: '100%', maxWidth: 540, alignSelf: 'center',
    minHeight: 60, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  title: { flex: 1, fontSize: 20, fontWeight: '800' },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  brandBadge: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 11 },
  content: {
    width: '100%', maxWidth: 540, alignSelf: 'center', flexGrow: 1,
    paddingHorizontal: 20, paddingTop: 4, paddingBottom: 18,
  },
  identity: { alignItems: 'center', gap: 6, paddingTop: 10, paddingBottom: 18, borderBottomWidth: 1 },
  avatar: { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center', marginBottom: 5 },
  avatarImage: { width: 100, height: 100, borderRadius: 50 },
  pencil: { position: 'absolute', bottom: 0, right: 0, width: 29, height: 29, borderRadius: 9, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 22, fontWeight: '800', textAlign: 'center' },
  email: { fontSize: 13, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingVertical: 6, paddingHorizontal: 4, borderRadius: 10 },
  rowText: { flex: 1, fontSize: 15, fontWeight: '600' },
  rowValue: { fontSize: 13, maxWidth: '42%', textAlign: 'right', flexShrink: 1 },
  note: { fontSize: 13, lineHeight: 19, marginTop: 12, marginBottom: 6 },
  actions: { marginTop: 12, gap: 12 },
  button: { minHeight: 51, borderRadius: 26, alignItems: 'center', justifyContent: 'center', paddingVertical: 10, paddingHorizontal: 14 },
  buttonText: { fontSize: 15, fontWeight: '800', textAlign: 'center' },
  save: { marginTop: 'auto', paddingTop: 18 },
  fields: { gap: 9, paddingTop: 5 },
  field: { minHeight: 53, flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 11, paddingHorizontal: 13, borderWidth: 1 },
  input: { flex: 1, fontSize: 15, paddingVertical: 12 },
  fieldError: { fontSize: 12, lineHeight: 17, marginTop: 4, marginHorizontal: 5 },
  optionList: { borderWidth: 1, borderRadius: 11, paddingHorizontal: 8 },
  pressed: { opacity: 0.75 },
});
