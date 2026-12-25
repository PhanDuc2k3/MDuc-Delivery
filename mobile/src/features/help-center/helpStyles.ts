import { StyleSheet } from 'react-native';

import { colors } from '../home/homeStyles';

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    width: '100%', maxWidth: 540, alignSelf: 'center', flexDirection: 'row', alignItems: 'center',
    minHeight: 62, paddingHorizontal: 10, paddingVertical: 6, gap: 4,
  },
  grow: { flex: 1 },
  title: { color: colors.ink, fontSize: 20, fontWeight: '800' },
  subtitle: { color: colors.muted, fontSize: 12, marginTop: 2 },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  tabs: { width: '100%', maxWidth: 540, alignSelf: 'center', flexDirection: 'row', paddingHorizontal: 16 },
  tab: {
    flex: 1, minHeight: 45, paddingHorizontal: 4, paddingVertical: 8, justifyContent: 'center', alignItems: 'center',
    borderBottomWidth: 2, borderBottomColor: colors.line,
  },
  tabSelected: { borderBottomColor: '#0C9D86' },
  tabText: { fontSize: 14, color: colors.muted, fontWeight: '600', textAlign: 'center' },
  tabTextSelected: { color: colors.accent, fontWeight: '800' },
  content: { width: '100%', maxWidth: 540, alignSelf: 'center', paddingHorizontal: 16, paddingTop: 14, paddingBottom: 22, gap: 11 },
  topics: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 1 },
  topic: {
    justifyContent: 'center', alignItems: 'center', minHeight: 36, paddingHorizontal: 11, paddingVertical: 5,
    borderRadius: 20, borderWidth: 1, borderColor: '#83BFAC',
  },
  topicSelected: { backgroundColor: '#087F6B', borderColor: '#087F6B' },
  topicText: { color: colors.accent, fontSize: 13, fontWeight: '700' },
  topicTextSelected: { color: '#FFFFFF' },
  search: {
    flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 50, paddingLeft: 12, borderRadius: 13,
    backgroundColor: colors.field, borderWidth: 1, borderColor: 'transparent',
  },
  searchFocused: { borderColor: '#58AD9C', backgroundColor: '#EAF8F4' },
  searchInput: { flex: 1, minHeight: 48, color: colors.ink, fontSize: 15, paddingRight: 8, paddingVertical: 8 },
  card: {
    borderRadius: 15, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EDF3F1',
    boxShadow: '0px 3px 12px #123E3311',
  },
  questionRow: {
    minHeight: 59, paddingHorizontal: 13, paddingVertical: 11, gap: 8,
    flexDirection: 'row', alignItems: 'center', borderRadius: 14,
  },
  question: { flex: 1, color: colors.ink, fontSize: 14, fontWeight: '800' },
  answerText: { color: colors.muted, fontSize: 14, lineHeight: 21 },
  answer: { color: colors.muted, fontSize: 14, lineHeight: 21, marginHorizontal: 13, paddingTop: 10, paddingBottom: 13 },
  divider: { borderTopWidth: 1, borderTopColor: colors.line },
  pressed: { backgroundColor: colors.mint },
  suggestions: {
    marginTop: -5, paddingHorizontal: 8, borderWidth: 1, borderColor: colors.line, borderRadius: 14,
    backgroundColor: '#FFFFFF', boxShadow: '0px 5px 15px #123E3318',
  },
  suggestionRow: { flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingHorizontal: 7, paddingVertical: 8 },
  empty: { alignItems: 'center', padding: 16, gap: 4 },
  resetButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 },
  contactRow: { minHeight: 63, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  contactIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.mint },
});
