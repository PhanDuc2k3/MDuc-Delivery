import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark } from '../../components/BrandMark';

const pages = [
  {
    title: 'Theo dõi vận đơn được phân công',
    image: require('../../../assets/onboarding/onboarding_shipments.jpg'),
  },
  {
    title: 'Nắm rõ điểm lấy và điểm giao',
    image: require('../../../assets/onboarding/onboarding_delivery.jpg'),
  },
  {
    title: 'Ghi nhận kết quả giao nhận',
    image: require('../../../assets/onboarding/onboarding_handoff.jpg'),
  },
];

export function SplashScreen() {
  return (
    <LinearGradient colors={['#008D7B', '#00574E']} style={styles.fill}>
      <StatusBar style="light" />
      <SafeAreaView style={styles.fill}>
        <View style={[styles.fill, styles.splashCenter]} accessible accessibilityLabel="MDucDelivery">
          <BrandMark />
        </View>
        <ActivityIndicator color="#48E2C4" style={styles.splashIndicator} accessibilityLabel="Đang mở ứng dụng" />
      </SafeAreaView>
    </LinearGradient>
  );
}

export function OnboardingScreen({ onFinish }: { onFinish: () => Promise<void> }) {
  const { width } = useWindowDimensions();
  const pager = useRef<ComponentRef<typeof ScrollView>>(null);
  const [page, setPage] = useState(-1);
  const [finishing, setFinishing] = useState(false);
  const lastPage = page === pages.length - 1;

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (page < 0) return false;

      if (page === 0) {
        setPage(-1);
      } else {
        pager.current?.scrollTo({ x: (page - 1) * width, animated: false });
        setPage(page - 1);
      }
      return true;
    });

    return () => back.remove();
  }, [page, width]);

  async function advance() {
    if (!lastPage) {
      pager.current?.scrollTo({ x: (page + 1) * width, animated: false });
      setPage(page + 1);
      return;
    }
    if (finishing) return;

    setFinishing(true);
    await onFinish();
  }

  if (page < 0) {
    return (
      <View style={[styles.fill, styles.welcome]}>
        <StatusBar style="light" />
        <Image
          source={require('../../../assets/onboarding/onboarding_welcome_photo.jpg')}
          style={styles.photo}
        />
        <LinearGradient
          colors={['#66051310', '#00000000', '#F5071815']}
          locations={[0, 0.3, 0.9]}
          style={StyleSheet.absoluteFill}
        />
        <SafeAreaView style={styles.fill}>
          <ScrollView contentContainerStyle={styles.welcomeContent}>
            <Text style={styles.welcomeLabel}>Chào mừng bạn đến với</Text>
            <Text accessibilityRole="header" style={styles.welcomeTitle}>MDucDelivery</Text>
            <Text style={styles.welcomeDescription}>Theo dõi vận đơn và cập nhật kết quả giao nhận ngay trên điện thoại.</Text>
            <ActionButton label="Khám phá" onPress={() => setPage(0)} />
          </ScrollView>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={[styles.fill, styles.carousel]}>
      <StatusBar style="light" />
      <ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        style={styles.pager}
        scrollEventThrottle={16}
        onScroll={(event) => {
          const offset = event.nativeEvent.contentOffset.x;
          const visiblePage = Math.max(0, Math.min(pages.length - 1, Math.round(offset / width)));
          setPage(visiblePage);
        }}
      >
        {pages.map(({ image, title }, index) => (
          <View
            key={title}
            style={{ width }}
            accessibilityElementsHidden={page !== index}
            importantForAccessibility={page === index ? 'auto' : 'no-hide-descendants'}
          >
            <View style={styles.hero}>
              <Image source={image} style={styles.photo} />
              <LinearGradient
                colors={['#A3051310', '#00000000']}
                style={styles.statusBarGradient}
              />
            </View>
            <SafeAreaView edges={['left', 'right']} style={styles.heading}>
              <Text accessibilityRole="header" style={styles.pageTitle} maxFontSizeMultiplier={2}>{title}</Text>
            </SafeAreaView>
          </View>
        ))}
      </ScrollView>
      <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.footer}>
        <View accessible accessibilityLabel={`Trang ${page + 1} trên ${pages.length}`} style={styles.dots}>
          {pages.map(({ title }, index) => (
            <View key={title} style={[styles.dot, index === page && styles.currentDot]} />
          ))}
        </View>
        <ActionButton
          label={finishing ? 'Đang mở…' : lastPage ? 'Bắt đầu' : 'Tiếp tục'}
          onPress={advance}
          disabled={finishing}
        />
      </SafeAreaView>
    </View>
  );
}

function ActionButton({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.buttonPressed, disabled && styles.buttonDisabled]}
    >
      <Text style={styles.buttonLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  splashCenter: { alignItems: 'center', justifyContent: 'center' },
  splashIndicator: { position: 'absolute', bottom: '16%', alignSelf: 'center' },
  welcome: { backgroundColor: '#00574E' },
  photo: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  welcomeContent: { flexGrow: 1, justifyContent: 'flex-end', padding: 28 },
  welcomeLabel: { color: '#FFFFFF', fontSize: 20, fontWeight: '600' },
  welcomeTitle: { color: '#48E2C4', fontSize: 38, fontWeight: '900', marginTop: 4 },
  welcomeDescription: { color: '#FFFFFF', fontSize: 16, marginTop: 8, marginBottom: 26 },
  carousel: { backgroundColor: '#FFFFFF' },
  pager: { flex: 1 },
  hero: { flex: 1, backgroundColor: '#00574E' },
  statusBarGradient: { position: 'absolute', top: 0, right: 0, left: 0, height: 100 },
  heading: { minHeight: 120, justifyContent: 'center', paddingHorizontal: 28, paddingVertical: 18 },
  pageTitle: { color: '#142621', fontSize: 28, fontWeight: '800', textAlign: 'center' },
  footer: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 20, gap: 16 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, alignItems: 'center', minHeight: 14 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#CEDBD7' },
  currentDot: { width: 21, backgroundColor: '#007D6D' },
  button: {
    minHeight: 52,
    borderRadius: 30,
    backgroundColor: '#007D6D',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  buttonPressed: { backgroundColor: '#005F53' },
  buttonDisabled: { opacity: 0.65 },
  buttonLabel: { color: '#FFFFFF', fontSize: 16, fontWeight: '700', textAlign: 'center' },
});
