import { Ionicons } from '@react-native-vector-icons/ionicons';
import { Alert, Pressable, Text, View } from 'react-native';

import { ChatConversation } from '../../components/ChatConversation';
import { type PreviewShipment } from '../home/homePreview';
import { colors, styles as homeStyles } from '../home/homeStyles';
import { type CourierMessage, courierGreeting, courierName } from './shipmentJourneyPreview';

export function showCourierCallPreview() {
  Alert.alert('Gọi nhân viên giao nhận', 'Đây là bản xem thử cuộc gọi với nhân viên giao nhận.');
}

export function CourierChat({ shipment, messages, onSend, onBack, onCall = showCourierCallPreview }: {
  shipment: PreviewShipment;
  messages: readonly CourierMessage[];
  onSend: (message: CourierMessage) => void;
  onBack: () => void;
  onCall?: () => void;
}) {
  return (
    <ChatConversation
      header={(
        <View style={homeStyles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="Quay lại" onPress={onBack} style={homeStyles.iconButton}>
            <Ionicons name="arrow-back" size={22} color={colors.ink} />
          </Pressable>
          <View style={homeStyles.grow}>
            <Text accessibilityRole="header" style={homeStyles.name}>{courierName}</Text>
            <Text style={homeStyles.rowSubtitle}>{shipment.code} · Chat mẫu</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Gọi nhân viên giao nhận" onPress={onCall} style={homeStyles.iconButton}>
            <Ionicons name="call-outline" size={21} color={colors.accent} />
          </Pressable>
        </View>
      )}
      messages={[
        { text: `Chào bạn, mình là ${courierName}. Mình phụ trách vận đơn ${shipment.code}.`, time: '08:40' },
        { text: 'Chào An, nhờ bạn cập nhật tình trạng kiện giúp mình nhé.', time: '08:41', outgoing: true },
        { text: courierGreeting(shipment.status), time: '08:42' },
        ...messages.map((message) => ({ ...message, outgoing: true })),
      ]}
      onSend={onSend}
    />
  );
}
