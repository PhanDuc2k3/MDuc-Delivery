import { Ionicons } from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import { type ComponentProps, useCallback, useEffect, useState } from 'react';
import { Alert, BackHandler, Keyboard, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ChatConversation, type ChatEntry, type ChatMessage } from '../../components/ChatConversation';
import { colors } from '../home/homeStyles';
import { contactChannels, findQuestions, getSupportReply, type HelpTopic, topics } from './helpPreview';
import { styles } from './helpStyles';

type Tab = 'faq' | 'contact';
type IconName = ComponentProps<typeof Ionicons>['name'];

const tabs: { id: Tab; label: string }[] = [
  { id: 'faq', label: 'Câu hỏi thường gặp' },
  { id: 'contact', label: 'Liên hệ' },
];

const greeting: readonly ChatEntry[] = [
  { text: 'Chào bạn! Mình là trợ lý hỗ trợ MDucDelivery.', time: '08:40' },
  { text: 'Mình cần trợ giúp theo dõi vận đơn.', time: '08:41', outgoing: true },
  { text: 'Bạn có thể gửi mã vận đơn mẫu hoặc mô tả vấn đề để mình hướng dẫn nhé.', time: '08:41' },
];

export function HelpCenterScreen({ onExit }: { onExit: () => void }) {
  const [tab, setTab] = useState<Tab>('faq');
  const [topic, setTopic] = useState<HelpTopic>('all');
  const [query, setQuery] = useState('');
  const [suggesting, setSuggesting] = useState(false);
  const [expanded, setExpanded] = useState<string | null>('about');
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState(greeting);

  const results = findQuestions(query, topic);
  const showSuggestions = suggesting && query.trim().length > 0 && results.length > 0;
  const filtered = topic !== 'all' || query.length > 0;

  const back = useCallback(() => {
    Keyboard.dismiss();
    if (chatOpen) setChatOpen(false);
    else onExit();
  }, [chatOpen, onExit]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      back();
      return true;
    });
    return () => subscription.remove();
  }, [back]);

  useEffect(() => {
    const subscription = Keyboard.addListener('keyboardDidHide', () => setSuggesting(false));
    return () => subscription.remove();
  }, []);

  function openChat() {
    Keyboard.dismiss();
    setSuggesting(false);
    setTab('contact');
    setChatOpen(true);
  }

  function resetSearch() {
    Keyboard.dismiss();
    setTopic('all');
    setQuery('');
    setSuggesting(false);
    setExpanded('about');
  }

  function openOptions() {
    Keyboard.dismiss();
    Alert.alert('Tùy chọn trợ giúp', '', [
      { text: 'Đóng', style: 'cancel' },
      ...(filtered && tab === 'faq' ? [{ text: 'Xóa bộ lọc', onPress: resetSearch }] : []),
      { text: 'Mở chat hỗ trợ', onPress: openChat },
    ], { cancelable: true });
  }

  function openChannel(channel: typeof contactChannels[number]) {
    if (channel.icon === 'headset-outline') {
      openChat();
      return;
    }
    Alert.alert(channel.label, 'Kênh này chưa được cấu hình. Bạn có thể thử chat hỗ trợ trong ứng dụng.', [
      { text: 'Đóng', style: 'cancel' },
      { text: 'Mở chat hỗ trợ', onPress: openChat },
    ], { cancelable: true });
  }

  function sendSupportMessage(message: ChatMessage) {
    const reply = getSupportReply(message.text, !!message.imageUris?.length);
    setMessages((previous) => [...previous, { ...message, outgoing: true }, { text: reply, time: message.time }]);
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      {chatOpen ? (
        <ChatConversation
          header={(
            <HelpHeader title="Chăm sóc khách hàng" subtitle="Chat mẫu" onBack={back}
              onCall={() => Alert.alert('Gọi hỗ trợ', 'Kênh gọi hỗ trợ chưa được cấu hình.', [{ text: 'Đóng' }], { cancelable: true })}
              onOptions={() => Alert.alert('Thông tin cuộc trò chuyện', 'Tin nhắn và ảnh chỉ hiển thị trong phiên xem thử.', [{ text: 'Đóng' }], { cancelable: true })} />
          )}
          messages={messages}
          onSend={sendSupportMessage}
        />
      ) : (
        <>
          <HelpHeader title="Trung tâm trợ giúp" onBack={back} onOptions={openOptions} />
          <View style={styles.tabs}>
            {tabs.map(({ id, label }) => (
              <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: tab === id }}
                onPress={() => { Keyboard.dismiss(); setSuggesting(false); setTab(id); }}
                style={[styles.tab, tab === id && styles.tabSelected]}>
                <Text style={[styles.tabText, tab === id && styles.tabTextSelected]}>{label}</Text>
              </Pressable>
            ))}
          </View>

          <ScrollView key={tab} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={styles.content}>
            {tab === 'faq' ? (
              <>
                <View style={styles.topics}>
                  {topics.map(({ id, label }) => (
                    <Pressable key={id} accessibilityRole="button" accessibilityState={{ selected: topic === id }}
                      onPress={() => { setTopic(id); setExpanded(null); }} style={[styles.topic, topic === id && styles.topicSelected]}>
                      <Text style={[styles.topicText, topic === id && styles.topicTextSelected]}>{label}</Text>
                    </Pressable>
                  ))}
                </View>

                <View style={[styles.search, suggesting && styles.searchFocused]}>
                  <Ionicons name="search-outline" size={20} color={suggesting ? colors.accent : colors.muted} />
                  <TextInput accessibilityLabel="Tìm câu hỏi" placeholder="Tìm câu hỏi" placeholderTextColor={colors.muted}
                    value={query} onChangeText={(value) => { setQuery(value); setExpanded(null); setSuggesting(true); }}
                    onFocus={() => setSuggesting(true)} onBlur={() => setSuggesting(false)} onSubmitEditing={() => setSuggesting(false)}
                    autoCapitalize="none" autoCorrect={false} returnKeyType="search" maxLength={120} selectionColor={colors.accent}
                    style={styles.searchInput} />
                  {!!query && <IconButton label="Xóa từ khóa" icon="close-circle-outline" onPress={() => { setQuery(''); setExpanded('about'); }} />}
                </View>

                {showSuggestions ? (
                  <View style={styles.suggestions}>
                    {results.slice(0, 4).map((item, index) => (
                      <Pressable key={item.id} accessibilityRole="button" onPress={() => {
                        Keyboard.dismiss();
                        setSuggesting(false);
                        setQuery(item.question);
                        setExpanded(item.id);
                      }} style={({ pressed }) => [styles.suggestionRow, index > 0 && styles.divider, pressed && styles.pressed]}>
                        <Text style={styles.question}>{item.question}</Text>
                      </Pressable>
                    ))}
                  </View>
                ) : (
                  results.map((item) => {
                    const open = expanded === item.id;
                    return (
                      <View key={item.id} style={styles.card}>
                        <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setExpanded(open ? null : item.id)}
                          style={({ pressed }) => [styles.questionRow, pressed && styles.pressed]}>
                          <Text style={styles.question}>{item.question}</Text>
                          <Ionicons name={open ? 'chevron-up' : 'chevron-down'} color={colors.accent} size={18} />
                        </Pressable>
                        {open && <Text style={[styles.answer, styles.divider]}>{item.answer}</Text>}
                      </View>
                    );
                  })
                )}
                {results.length === 0 && (
                  <View style={[styles.card, styles.empty]}>
                    <Text accessibilityLiveRegion="polite" style={styles.answerText}>Không tìm thấy câu hỏi phù hợp.</Text>
                    <Pressable accessibilityRole="button" onPress={resetSearch} style={styles.resetButton}>
                      <Text style={styles.tabTextSelected}>Xóa bộ lọc</Text>
                    </Pressable>
                  </View>
                )}
              </>
            ) : (
              contactChannels.map((channel) => (
                <Pressable key={channel.label} accessibilityRole="button" onPress={() => openChannel(channel)}
                  style={({ pressed }) => [styles.card, styles.contactRow, pressed && styles.pressed]}>
                  <View style={styles.contactIcon}><Ionicons name={channel.icon} size={21} color={colors.accent} /></View>
                  <Text style={styles.question}>{channel.label}</Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.muted} />
                </Pressable>
              ))
            )}
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  );
}

function HelpHeader({ title, subtitle, onBack, onCall, onOptions }: {
  title: string;
  subtitle?: string;
  onBack: () => void;
  onCall?: () => void;
  onOptions: () => void;
}) {
  return (
    <View style={styles.header}>
      <IconButton label="Quay lại" icon="arrow-back" onPress={onBack} />
      <View style={styles.grow}>
        <Text accessibilityRole="header" style={styles.title}>{title}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      {onCall && <IconButton label="Gọi hỗ trợ" icon="call-outline" onPress={onCall} />}
      <IconButton label={onCall ? 'Tùy chọn cuộc trò chuyện' : 'Tùy chọn trợ giúp'} icon="ellipsis-horizontal-circle-outline" onPress={onOptions} />
    </View>
  );
}

function IconButton({ label, icon, onPress }: { label: string; icon: IconName; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.iconButton}>
      <Ionicons name={icon} size={22} color={colors.ink} />
    </Pressable>
  );
}
