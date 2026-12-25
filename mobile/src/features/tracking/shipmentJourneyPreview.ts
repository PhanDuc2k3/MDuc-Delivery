import { type ChatMessage } from '../../components/ChatConversation';
import { type PreviewShipment, type ShipmentStatus } from '../home/homePreview';

export const courierName = 'Minh An';

export type CourierMessage = ChatMessage;

export type CourierChats = Record<string, CourierMessage[]>;

const journeyByStatus = {
  WAITING_PICKUP: { title: 'Đang chờ lấy hàng', summary: 'Kiện hàng đang chờ bàn giao tại cửa hàng.', eta: 'Chờ bàn giao', currentStep: 0 },
  IN_TRANSIT: { title: 'Kiện hàng đang trên đường giao', summary: 'Nhân viên giao nhận đã lấy kiện từ cửa hàng.', eta: 'Trong hôm nay', currentStep: 1 },
  DELIVERED: { title: 'Kiện hàng đã được giao', summary: 'Kiện hàng đã đến điểm giao.', eta: 'Đã đến nơi', currentStep: 2 },
} satisfies Record<ShipmentStatus, { title: string; summary: string; eta: string; currentStep: number }>;

export function getJourney(shipment: PreviewShipment) {
  return {
    ...journeyByStatus[shipment.status],
    steps: [
      { label: 'Chờ bàn giao', location: shipment.shop },
      { label: 'Đơn vị vận chuyển đã nhận hàng', location: shipment.pickup },
      { label: 'Giao hàng thành công', location: shipment.destination },
    ],
  };
}

export function courierGreeting(status: ShipmentStatus) {
  return {
    WAITING_PICKUP: 'Mình sẽ đến cửa hàng lấy kiện. Nhờ bạn kiểm tra lại thông tin bàn giao nhé.',
    IN_TRANSIT: 'Mình đã nhận kiện từ cửa hàng và đang trên đường đến điểm giao.',
    DELIVERED: 'Mình đã bàn giao kiện tại điểm giao. Bạn có thể kiểm tra lại mốc giao hàng trong ứng dụng.',
  }[status];
}
