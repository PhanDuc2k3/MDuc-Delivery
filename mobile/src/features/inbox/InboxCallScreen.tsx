import { Ionicons } from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import { type ComponentProps, useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PreviewPortrait } from '../../components/PreviewPortrait';
import { colors, styles as homeStyles } from '../home/homeStyles';
import { formatCallDuration } from './inboxPreview';
import { inboxStyles } from './inboxStyles';

type Icon = ComponentProps<typeof Ionicons>['name'];

export function InboxCallScreen({ contact, startedAt, onEnd }: {
  contact: { name: string; portrait: number };
  startedAt: number;
  onEnd: () => void;
}) {
  const [elapsed, setElapsed] = useState(0);
  const [video, setVideo] = useState(false);
  const [speaker, setSpeaker] = useState(true);

  useEffect(() => {
    function tick() {
      setElapsed(Math.max(0, Math.floor((Date.now() - startedAt) / 1000)));
    }
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [startedAt]);

  return (
    <Modal animationType="slide" onRequestClose={onEnd}>
      <SafeAreaView style={homeStyles.screen}>
        <StatusBar style="dark" />
        <View style={inboxStyles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="Kết thúc cuộc gọi và quay lại" onPress={onEnd} style={inboxStyles.iconButton}>
            <Ionicons name="arrow-back" size={23} color={colors.ink} />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.caller}>
            <PreviewPortrait index={contact.portrait} size={166} backgroundColor={colors.mint} />
            <Text accessibilityRole="header" style={styles.name}>{contact.name}</Text>
            <Text accessibilityLabel={`Thời lượng ${formatCallDuration(elapsed)}`} style={styles.timer}>{formatCallDuration(elapsed)}</Text>
            <Text style={styles.note}>Cuộc gọi mô phỏng</Text>
          </View>
          <View style={styles.controls}>
            <CallButton icon="call" label="Kết thúc" background="#BC354A" onPress={onEnd} />
            <CallButton icon={video ? 'videocam' : 'videocam-off'} label="Video"
              selected={video} background={video ? colors.accent : colors.mint} onPress={() => setVideo(!video)} />
            <CallButton icon={speaker ? 'volume-high' : 'volume-mute'} label="Loa"
              selected={speaker} background={speaker ? '#9A5400' : colors.mint} onPress={() => setSpeaker(!speaker)} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

function CallButton({ icon, label, background, onPress, selected }: {
  icon: Icon;
  label: string;
  background: string;
  onPress: () => void;
  selected?: boolean;
}) {
  return (
    <Pressable accessibilityRole={selected === undefined ? 'button' : 'togglebutton'}
      accessibilityLabel={label} accessibilityState={selected === undefined ? undefined : { checked: selected }}
      onPress={onPress} style={({ pressed }) => [styles.control, pressed && styles.pressed]}>
      <View style={[styles.controlIcon, { backgroundColor: background }]}>
        <Ionicons name={icon} size={27} color={selected === false ? colors.accent : '#FFFFFF'} />
      </View>
      <Text style={styles.controlLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 540, alignSelf: 'center', flexGrow: 1, paddingHorizontal: 22, paddingBottom: 27 },
  caller: { flex: 1, minHeight: 280, alignItems: 'center', justifyContent: 'center', gap: 9, paddingVertical: 22 },
  name: { color: colors.ink, fontSize: 26, fontWeight: '800', textAlign: 'center', marginTop: 8 },
  timer: { color: colors.ink, fontSize: 17, fontVariant: ['tabular-nums'] },
  note: { color: colors.muted, fontSize: 13, textAlign: 'center' },
  controls: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 15, marginTop: 12 },
  control: { minWidth: 69, alignItems: 'center', gap: 6 },
  controlIcon: { width: 62, height: 62, borderRadius: 31, alignItems: 'center', justifyContent: 'center' },
  controlLabel: { color: colors.ink, fontSize: 12, textAlign: 'center', fontWeight: '600' },
  pressed: { opacity: 0.75 },
});
