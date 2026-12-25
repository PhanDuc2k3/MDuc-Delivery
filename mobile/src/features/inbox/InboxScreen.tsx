import { Ionicons } from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import { type ReactNode, useCallback, useEffect, useState } from 'react';
import { Alert, BackHandler, Keyboard, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ChatConversation, type ChatMessage } from '../../components/ChatConversation';
import { PreviewPortrait } from '../../components/PreviewPortrait';
import { colors, styles as homeStyles } from '../home/homeStyles';
import { InboxCallScreen } from './InboxCallScreen';
import { formatCallDuration, formatInboxDate, normalizeInboxSearch, type InboxCall, type InboxContact, type InboxPreview } from './inboxPreview';
import { inboxStyles as styles } from './inboxStyles';

const tabs = [
  { id: 'chats', label: 'Tin nhắn' },
  { id: 'calls', label: 'Cuộc gọi' },
] as const;
const callKinds = {
  outgoing: { label: 'Cuộc gọi đi', icon: 'arrow-up-outline', color: colors.accent },
  incoming: { label: 'Cuộc gọi đến', icon: 'arrow-down-outline', color: '#285F9B' },
  missed: { label: 'Cuộc gọi nhỡ', icon: 'close-circle-outline', color: '#AD3546' },
} as const;

type ActiveCall = { id: string; contact: InboxContact; startedAt: number };

export function InboxScreen({ inbox, onChange, onExit, tabBar }: {
  inbox: InboxPreview;
  onChange: (update: (previous: InboxPreview) => InboxPreview) => void;
  onExit: () => void;
  tabBar: ReactNode;
}) {
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('chats');
  const [threadId, setThreadId] = useState<InboxContact['id']>();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeCall, setActiveCall] = useState<ActiveCall>();
  const currentThread = inbox.threads.find(({ contact }) => contact.id === threadId);
  const today = new Date();
  const terms = normalizeInboxSearch(query).split(/\s+/);
  const threads = inbox.threads
    .map((thread) => ({ ...thread, latest: thread.messages[thread.messages.length - 1] }))
    .filter(({ contact, latest }) => {
      const content = normalizeInboxSearch(`${contact.name} ${latest.text}`);
      return terms.every((term) => content.includes(term));
    })
    .sort((first, second) => second.latest.sentAt - first.latest.sentAt);
  const calls = inbox.calls.filter(({ contact }) => {
    const name = normalizeInboxSearch(contact.name);
    return terms.every((term) => name.includes(term));
  });

  const back = useCallback(() => {
    Keyboard.dismiss();
    if (threadId) setThreadId(undefined);
    else if (searchOpen) {
      setSearchOpen(false);
      setQuery('');
    } else onExit();
  }, [threadId, searchOpen, onExit]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      back();
      return true;
    });
    return () => subscription.remove();
  }, [back]);

  function openThread(contact: InboxContact) {
    Keyboard.dismiss();
    onChange((previous) => ({
      ...previous,
      threads: previous.threads.map((thread) => thread.contact.id === contact.id ? { ...thread, unread: 0 } : thread),
    }));
    setThreadId(contact.id);
  }

  function sendMessage(id: InboxContact['id'], message: ChatMessage) {
    const sentAt = Date.now();
    onChange((previous) => ({
      ...previous,
      threads: previous.threads.map((thread) => thread.contact.id === id
        ? { ...thread, messages: [...thread.messages, { ...message, sentAt, outgoing: true }] }
        : thread),
    }));
  }

  function showInboxOptions() {
    Keyboard.dismiss();
    Alert.alert('Tùy chọn hộp thư', undefined, [
      { text: 'Đóng', style: 'cancel' },
      { text: 'Đánh dấu tất cả đã đọc', onPress: () => onChange((previous) => ({
        ...previous,
        threads: previous.threads.map((thread) => ({ ...thread, unread: 0 })),
      })) },
    ], { cancelable: true });
  }

  function showThreadOptions(contact: InboxContact) {
    Keyboard.dismiss();
    Alert.alert(contact.name, undefined, [
      { text: 'Đóng', style: 'cancel' },
      { text: 'Đánh dấu chưa đọc', onPress: () => {
        onChange((previous) => ({
          ...previous,
          threads: previous.threads.map((thread) => thread.contact.id === contact.id ? { ...thread, unread: 1 } : thread),
        }));
        setThreadId(undefined);
      } },
    ], { cancelable: true });
  }

  function startCall(contact: InboxContact) {
    Keyboard.dismiss();
    const startedAt = Date.now();
    setActiveCall({ id: `call-${startedAt}-${contact.id}`, contact, startedAt });
  }

  function endCall(call: ActiveCall) {
    const duration = Math.max(0, Math.floor((Date.now() - call.startedAt) / 1000));
    onChange((previous) => previous.calls.some(({ id }) => id === call.id) ? previous : {
      ...previous,
      calls: [{ ...call, kind: 'outgoing', duration }, ...previous.calls],
    });
    setActiveCall(undefined);
  }

  return (
    <SafeAreaView style={homeStyles.screen}>
      <StatusBar style="dark" />
      {currentThread ? (
        <ChatConversation
          key={currentThread.contact.id}
          maxPhotos={4}
          header={(
            <View style={styles.header}>
              <Pressable accessibilityRole="button" accessibilityLabel="Quay lại" onPress={back} style={styles.iconButton}>
                <Ionicons name="arrow-back" size={23} color={colors.ink} />
              </Pressable>
              <Text accessibilityRole="header" numberOfLines={2} style={styles.title}>{currentThread.contact.name}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Gọi thử" onPress={() => startCall(currentThread.contact)} style={styles.iconButton}>
                <Ionicons name="call-outline" size={22} color={colors.accent} />
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Tùy chọn cuộc trò chuyện"
                onPress={() => showThreadOptions(currentThread.contact)} style={styles.iconButton}>
                <Ionicons name="ellipsis-horizontal-circle-outline" size={23} color={colors.ink} />
              </Pressable>
            </View>
          )}
          messages={currentThread.messages.map((message) => ({ ...message, dayLabel: formatInboxDate(message.sentAt, today) }))}
          onSend={(message) => sendMessage(currentThread.contact.id, message)}
        />
      ) : (
        <>
          <View style={styles.header}>
            <View style={styles.brand}><Ionicons name="chatbubble-ellipses" size={17} color="#FFFFFF" /></View>
            <Text accessibilityRole="header" style={styles.title}>Hộp thư</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={searchOpen ? 'Đóng tìm kiếm' : 'Tìm trong hộp thư'}
              accessibilityState={{ expanded: searchOpen }}
              onPress={searchOpen ? back : () => setSearchOpen(true)} style={styles.iconButton}>
              <Ionicons name={searchOpen ? 'close' : 'search-outline'} size={22} color={colors.ink} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Tùy chọn hộp thư" onPress={showInboxOptions} style={styles.iconButton}>
              <Ionicons name="ellipsis-horizontal-circle-outline" size={23} color={colors.ink} />
            </Pressable>
          </View>
          <View style={styles.controls}>
            <View style={styles.segmented}>
              {tabs.map(({ id, label }) => (
                <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: tab === id }}
                  onPress={() => { Keyboard.dismiss(); setTab(id); }}
                  style={[styles.segment, tab === id && styles.segmentActive]}>
                  <Text style={[styles.segmentLabel, tab === id && styles.segmentLabelActive]}>{label}</Text>
                </Pressable>
              ))}
            </View>
            {searchOpen && (
              <View style={styles.search}>
                <Ionicons name="search-outline" size={19} color={colors.muted} />
                <TextInput autoFocus accessibilityLabel="Tìm trong hộp thư"
                  placeholder={tab === 'chats' ? 'Tìm theo tên hoặc tin nhắn' : 'Tìm theo tên'}
                  placeholderTextColor={colors.muted} value={query} onChangeText={setQuery}
                  autoCorrect={false} returnKeyType="search" style={styles.searchInput} />
                {!!query && (
                  <Pressable accessibilityRole="button" accessibilityLabel="Xóa nội dung tìm kiếm" onPress={() => setQuery('')} style={styles.iconButton}>
                    <Ionicons name="close-circle-outline" size={21} color={colors.muted} />
                  </Pressable>
                )}
              </View>
            )}
          </View>
          <ScrollView key={tab} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.list}>
            {tab === 'chats' ? threads.map(({ contact, latest, unread }) => {
              const snippet = latest.text || 'Ảnh đính kèm';
              const time = formatInboxDate(latest.sentAt, today, true);
              return (
                <Pressable key={contact.id} accessibilityRole="button"
                  accessibilityLabel={`${contact.name}, ${unread ? `${unread} tin chưa đọc, ` : ''}${snippet}, ${time}`}
                  onPress={() => openThread(contact)}
                  style={({ pressed }) => [styles.thread, pressed && homeStyles.pressed]}>
                  <PreviewPortrait index={contact.portrait} size={48} backgroundColor={colors.mint} />
                  <View style={styles.main}>
                    <Text style={styles.person} numberOfLines={1}>{contact.name}</Text>
                    <Text style={[styles.preview, unread > 0 && styles.previewUnread]} numberOfLines={1}>{snippet}</Text>
                  </View>
                  <View style={styles.threadMeta}>
                    {unread > 0 && <View style={styles.unread}><Text style={styles.unreadText}>{unread}</Text></View>}
                    <Text style={styles.time}>{time}</Text>
                  </View>
                </Pressable>
              );
            }) : calls.map((call) => {
              const { contact, kind, startedAt, duration } = call;
              const appearance = callKinds[kind];
              return (
                <View key={call.id} style={styles.thread}>
                  <PreviewPortrait index={contact.portrait} size={48} backgroundColor={colors.mint} />
                  <View style={styles.main}>
                    <Text style={styles.person}>{contact.name}</Text>
                    <View style={styles.callMeta}>
                      <Ionicons name={appearance.icon} size={15} color={appearance.color} />
                      <Text style={[styles.callType, { color: appearance.color }]}>
                        {appearance.label} · {formatInboxDate(startedAt, today, true)}
                        {duration !== undefined && ` · ${formatCallDuration(duration)}`}
                      </Text>
                    </View>
                  </View>
                  <Pressable accessibilityRole="button" accessibilityLabel={`Gọi thử cho ${contact.name}`}
                    onPress={() => startCall(contact)} style={[styles.iconButton, styles.callBack]}>
                    <Ionicons name="call-outline" size={20} color={colors.accent} />
                  </Pressable>
                </View>
              );
            })}
            {(tab === 'chats' ? threads.length : calls.length) === 0 && (
              <View style={styles.empty}>
                <Ionicons name="search-outline" size={30} color={colors.accent} />
                <Text accessibilityLiveRegion="polite" style={styles.emptyText}>
                  {tab === 'chats' ? 'Không tìm thấy cuộc trò chuyện.' : 'Không tìm thấy cuộc gọi.'}
                </Text>
              </View>
            )}
          </ScrollView>
          {tabBar}
        </>
      )}
      {activeCall && (
        <InboxCallScreen contact={activeCall.contact} startedAt={activeCall.startedAt} onEnd={() => endCall(activeCall)} />
      )}
    </SafeAreaView>
  );
}
