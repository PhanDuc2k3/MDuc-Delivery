import { Ionicons } from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import { type ComponentProps, useCallback, useEffect, useState } from 'react';
import { Alert, BackHandler, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DropCenterMap } from './DropCenterMap';
import { type DropCenter, searchDropCenters } from './dropCentersPreview';
import { colors, styles } from './dropCentersStyles';

type IconName = ComponentProps<typeof Ionicons>['name'];
type Stage = { kind: 'map' | 'list' } | {
  kind: 'detail' | 'route' | 'navigation';
  center: DropCenter;
  returnTo: 'map' | 'list';
};

const demoDuration = 24_000;

export function DropCentersScreen({ avatar, onExit }: { avatar?: string; onExit: () => void }) {
  const [stage, setStage] = useState<Stage>({ kind: 'map' });
  const [query, setQuery] = useState('');
  const [progress, setProgress] = useState(0);
  const [sheetHeight, setSheetHeight] = useState(0);
  const selected = 'center' in stage ? stage.center : undefined;
  const navigating = stage.kind === 'navigation';
  const showingSheet = stage.kind === 'list' || stage.kind === 'detail';

  useEffect(() => {
    if (!navigating) return;

    const started = Date.now();
    const timer = setInterval(() => {
      const next = Math.min(1, (Date.now() - started) / demoDuration);
      setProgress(next);
      if (next === 1) clearInterval(timer);
    }, 250);

    return () => clearInterval(timer);
  }, [navigating]);

  const back = useCallback(() => {
    Keyboard.dismiss();
    switch (stage.kind) {
      case 'map': onExit(); break;
      case 'list': setStage({ kind: 'map' }); break;
      case 'detail': setStage({ kind: stage.returnTo }); break;
      case 'route': setStage({ ...stage, kind: 'detail' }); break;
      case 'navigation': setStage({ ...stage, kind: 'route' }); break;
    }
  }, [onExit, stage]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      back();
      return true;
    });
    return () => subscription.remove();
  }, [back]);

  function selectCenter(center: DropCenter) {
    Keyboard.dismiss();
    const returnTo = stage.kind === 'list' || (stage.kind === 'detail' && stage.returnTo === 'list') ? 'list' : 'map';
    setStage({ kind: 'detail', center, returnTo });
  }

  function toggleSearch() {
    if (stage.kind === 'list') {
      back();
    } else {
      setQuery('');
      setStage({ kind: 'list' });
    }
  }

  function openOptions() {
    Keyboard.dismiss();
    Alert.alert('Bản đồ minh họa', 'Vị trí, địa chỉ và tuyến đường trên màn hình dùng dữ liệu mẫu.', [
      { text: 'Đóng', style: 'cancel' },
      { text: 'Về bản đồ', onPress: () => setStage({ kind: 'map' }) },
    ], { cancelable: true });
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <IconButton label="Quay lại" icon="arrow-back" onPress={back} />
        <Text accessibilityRole="header" style={styles.title}>Điểm gửi gần bạn</Text>
        <IconButton label={stage.kind === 'list' ? 'Đóng tìm kiếm' : 'Tìm điểm gửi'} icon="search-outline" onPress={toggleSearch} />
        <IconButton label="Thông tin bản đồ" icon="ellipsis-horizontal-circle-outline" onPress={openOptions} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.body}>
        <DropCenterMap
          avatar={avatar}
          selected={selected}
          showRoute={stage.kind === 'route' || navigating}
          progress={navigating ? progress : null}
          coveredHeight={stage.kind === 'detail' ? sheetHeight : 0}
          onSelect={stage.kind === 'list' || stage.kind === 'map' || stage.kind === 'detail' ? selectCenter : undefined}
        />

        {stage.kind === 'map' && (
          <View style={styles.mapFooter} pointerEvents="box-none">
            <Text style={styles.mapLegend}>Bản đồ minh họa</Text>
            <Pressable accessibilityRole="button" onPress={toggleSearch} style={styles.listButton}>
              <Ionicons name="list" color={colors.accent} size={21} />
              <Text style={styles.listButtonText}>Danh sách</Text>
            </Pressable>
          </View>
        )}

        {showingSheet && (
          <View style={styles.sheet} onLayout={({ nativeEvent }) => setSheetHeight(nativeEvent.layout.height)}>
            <View style={styles.handle} />
            <View style={styles.sheetHeader}>
              <Text accessibilityRole="header" style={styles.sheetTitle}>{stage.kind === 'list' ? 'Danh sách điểm gửi' : 'Thông tin điểm gửi'}</Text>
              <View style={styles.sheetClose}><IconButton label="Đóng bảng điểm gửi" icon="close" onPress={back} /></View>
            </View>

            {stage.kind === 'list' && <CentersList query={query} onQueryChange={setQuery} onSelect={selectCenter} />}
            {stage.kind === 'detail' && (
              <CenterDetails center={stage.center} onRoute={() => setStage({ ...stage, kind: 'route' })} />
            )}
          </View>
        )}

        {(stage.kind === 'route' || stage.kind === 'navigation') && (
          <View style={styles.directions}>
            <View style={styles.directionInfo}>
              <View style={styles.directionIcon}>
                <Ionicons name={progress === 1 && navigating ? 'checkmark' : 'navigate-outline'} color={colors.accent} size={22} />
              </View>
              <View style={styles.grow}>
                <Text accessibilityRole="header" style={styles.centerName}>{stage.center.name}</Text>
                <Text accessibilityLiveRegion="polite" style={styles.hint}>
                  {navigating ? (progress === 1 ? 'Đã đến điểm gửi · Mô phỏng' : 'Đang chỉ đường mô phỏng') : `${stage.center.distance} · Tuyến đường minh họa`}
                </Text>
              </View>
            </View>
            <ActionButton label={navigating ? (progress === 1 ? 'Kết thúc' : 'Dừng chỉ đường') : 'Bắt đầu chỉ đường'} secondary={navigating} onPress={() => {
              if (navigating) {
                setStage({ ...stage, kind: progress === 1 ? 'detail' : 'route' });
              } else {
                setProgress(0);
                setStage({ ...stage, kind: 'navigation' });
              }
            }} />
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function CentersList({ query, onQueryChange, onSelect }: { query: string; onQueryChange: (query: string) => void; onSelect: (center: DropCenter) => void }) {
  const results = searchDropCenters(query);

  return (
    <>
      <View style={styles.searchField}>
        <Ionicons name="search-outline" color={colors.muted} size={19} />
        <TextInput
          accessibilityLabel="Tìm theo tên hoặc địa chỉ điểm gửi"
          placeholder="Tìm theo tên hoặc địa chỉ"
          placeholderTextColor={colors.muted}
          value={query}
          onChangeText={onQueryChange}
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={120}
          returnKeyType="search"
          style={styles.searchInput}
        />
        {!!query && <IconButton label="Xóa từ khóa" icon="close-circle-outline" onPress={() => onQueryChange('')} />}
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.listContent}>
        {results.length === 0 && <Text accessibilityLiveRegion="polite" style={styles.empty}>Không tìm thấy điểm gửi phù hợp.</Text>}
        {results.map((center) => (
          <Pressable key={center.id} accessibilityRole="button" onPress={() => onSelect(center)} style={({ pressed }) => [styles.centerRow, pressed && styles.pressed]}>
            <Ionicons name="location" size={23} color={colors.accent} />
            <View style={styles.grow}>
              <Text style={styles.centerName}>{center.name}</Text>
              <Text style={styles.hint}>{center.address}</Text>
            </View>
            <Text style={styles.distance}>{center.distance}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </>
  );
}

function CenterDetails({ center, onRoute }: { center: DropCenter; onRoute: () => void }) {
  return (
    <>
      <ScrollView contentContainerStyle={styles.details}>
        <View style={styles.badge}><Ionicons name="location" color={colors.accent} size={30} /></View>
        <Text accessibilityRole="header" style={styles.detailName}>{center.name}</Text>
        <Text style={styles.address}>{center.address}</Text>
        <View style={styles.detailMetadata}>
          <View style={styles.metadataItem}>
            <Ionicons name="time" color={colors.accent} size={16} />
            <Text accessibilityLabel={`Giờ mở cửa ${center.hours}`} style={styles.metadataText}>{center.hours}</Text>
          </View>
          <View style={styles.metadataItem}>
            <Ionicons name="location" color={colors.accent} size={16} />
            <Text style={styles.metadataText}>Cách bạn {center.distance}</Text>
          </View>
        </View>
        <View style={styles.contact}>
          <Ionicons name="call" color={colors.accent} size={17} />
          <Text style={styles.centerName}>{center.phone}</Text>
        </View>
      </ScrollView>
      <View style={styles.actions}>
        <View style={styles.grow}>
          <ActionButton label="Gọi" secondary onPress={() => Alert.alert('Gọi điểm gửi', 'Số điện thoại trên màn hình là số mẫu.', [{ text: 'Đóng' }], { cancelable: true })} />
        </View>
        <View style={styles.grow}><ActionButton label="Chỉ đường" onPress={onRoute} /></View>
      </View>
    </>
  );
}

function IconButton({ label, icon, onPress }: { label: string; icon: IconName; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.iconButton}>
      <Ionicons name={icon} size={22} color={colors.ink} />
    </Pressable>
  );
}

function ActionButton({ label, secondary, onPress }: { label: string; secondary?: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.actionButton, secondary && styles.secondaryButton, pressed && styles.actionPressed]}>
      <Text style={[styles.actionLabel, secondary && styles.secondaryLabel]}>{label}</Text>
    </Pressable>
  );
}
