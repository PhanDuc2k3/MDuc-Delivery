import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark } from '../../components/BrandMark';

export function LoginScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.brand}>
          <BrandMark size={60} />
          <Text style={styles.brandName}>MDucDelivery</Text>
        </View>
        <Text accessibilityRole="header" style={styles.title}>Đăng nhập</Text>
        <Text style={styles.description}>Sử dụng tài khoản nội bộ của đơn vị vận chuyển để truy cập vận đơn.</Text>
        <Text style={styles.status}>Đăng nhập đang chờ kết nối với hệ thống xác thực.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F3FAF7' },
  content: { flexGrow: 1, justifyContent: 'center', gap: 12, padding: 28 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  brandName: { color: '#007D6D', fontSize: 22, fontWeight: '800', flexShrink: 1 },
  title: { color: '#142621', fontSize: 36, fontWeight: '800' },
  description: { color: '#30554D', fontSize: 16 },
  status: {
    color: '#30554D',
    backgroundColor: '#E2F2EB',
    borderRadius: 16,
    marginTop: 16,
    padding: 16,
    fontSize: 15,
  },
});
