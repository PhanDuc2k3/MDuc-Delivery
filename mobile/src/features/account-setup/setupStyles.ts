import { StyleSheet } from 'react-native';

import { authColors } from '../auth/AuthLayout';

export const setupStyles = StyleSheet.create({
  footer: { marginTop: 'auto', paddingTop: 22 },
  instructions: { color: authColors.muted, fontSize: 15, lineHeight: 22, textAlign: 'center' },
  error: { color: authColors.error, fontSize: 13, lineHeight: 18 },
});
