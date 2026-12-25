const notificationTypes = {
  pickup: { icon: 'cube-outline', color: '#087363', background: '#DCF7ED' },
  transit: { icon: 'bicycle-outline', color: '#285F9B', background: '#E8F2FF' },
  delivered: { icon: 'checkmark-circle-outline', color: '#087363', background: '#E0F6EF' },
  retry: { icon: 'refresh-outline', color: '#915011', background: '#FFF0D8' },
} as const;

export const previewNotifications = [
  { id: 'received-1086', code: 'MD247-1086', type: 'pickup', title: 'Đơn mới chờ lấy hàng', description: 'Tiệm Mộc đã chuẩn bị kiện và sẵn sàng bàn giao.', daysAgo: 0, time: '08:45', unread: true },
  { id: 'picked-up-1085', code: 'MD247-1085', type: 'transit', title: 'Đã nhận kiện từ cửa hàng', description: 'Kiện từ Nhà Sách Mây đang trên đường giao.', daysAgo: 0, time: '08:20', unread: true },
  { id: 'delivered-1084', code: 'MD247-1084', type: 'delivered', title: 'Giao hàng thành công', description: 'Kiện từ Góc Nhà Xanh đã được giao cho người nhận.', daysAgo: 0, time: '07:50', unread: false },
  { id: 'retry-1082', code: 'MD247-1082', type: 'retry', title: 'Cần giao lại', description: 'Chưa liên hệ được người nhận. Vận đơn cần được giao lại.', daysAgo: 1, time: '16:20', unread: false },
  { id: 'received-1083', code: 'MD247-1083', type: 'pickup', title: 'Đơn mới chờ lấy hàng', description: 'Tiệm Mộc đã chuẩn bị kiện và sẵn sàng bàn giao.', daysAgo: 3, time: '09:15', unread: false },
] as const;

export type PreviewNotification = (typeof previewNotifications)[number];

export function notificationAppearance(notification: PreviewNotification) {
  return notificationTypes[notification.type];
}

export function notificationDay(daysAgo: number, today: Date) {
  if (daysAgo === 0) return 'Hôm nay';
  if (daysAgo === 1) return 'Hôm qua';
  const day = new Date(today);
  day.setDate(day.getDate() - daysAgo);
  return `${day.getDate()} tháng ${day.getMonth() + 1}, ${day.getFullYear()}`;
}
