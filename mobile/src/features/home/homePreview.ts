export type HomeProfile = {
  name: string;
  avatar?: string;
  fullName?: string;
  nickname?: string;
  birthDate?: string;
  email?: string;
  country?: string;
  phone?: string;
  gender?: string;
  address?: string;
};

export const shipmentStatuses = {
  WAITING_PICKUP: { label: 'Chờ lấy hàng', icon: 'cube-outline', color: '#8A5612', background: '#FFF1D9' },
  IN_TRANSIT: { label: 'Đang giao', icon: 'bicycle-outline', color: '#215D93', background: '#E8F3FF' },
  DELIVERED: { label: 'Đã giao', icon: 'checkmark-circle-outline', color: '#087363', background: '#E0F6EF' },
} as const;

export type ShipmentStatus = keyof typeof shipmentStatuses;
export type ShipmentDirection = 'sent' | 'received';

export type PreviewShipment = {
  code: string;
  shop: string;
  pickup: string;
  destination: string;
  status: ShipmentStatus;
  direction: ShipmentDirection;
  weight: string;
  deliveryEstimate?: string;
  createdAt?: Date;
};

export const previewShipments: PreviewShipment[] = [
  { code: 'MD247-1086', shop: 'Tiệm Mộc', pickup: '24 Nguyễn Thị Minh Khai, Quận 1', destination: '52 Võ Văn Tần, Quận 3', status: 'WAITING_PICKUP', direction: 'sent', weight: '1,8' },
  { code: 'MD247-1085', shop: 'Nhà Sách Mây', pickup: '15 Bùi Viện, Quận 1', destination: '32 Nguyễn Đình Chiểu, Quận 3', status: 'IN_TRANSIT', direction: 'received', weight: '2,4' },
  { code: 'MD247-1084', shop: 'Góc Nhà Xanh', pickup: '18 Nguyễn Huệ, Quận 1', destination: '76 Hai Bà Trưng, Quận 1', status: 'DELIVERED', direction: 'sent', weight: '1,2' },
  { code: 'MD247-1083', shop: 'Tiệm Mộc', pickup: '24 Nguyễn Thị Minh Khai, Quận 1', destination: '14 Trần Quang Khải, Quận 1', status: 'WAITING_PICKUP', direction: 'received', weight: '3,2' },
  { code: 'MD247-1082', shop: 'Góc Nhà Xanh', pickup: '18 Nguyễn Huệ, Quận 1', destination: '21 Nam Kỳ Khởi Nghĩa, Quận 3', status: 'IN_TRANSIT', direction: 'sent', weight: '2,4' },
  { code: 'MD247-1081', shop: 'Nhà Sách Mây', pickup: '15 Bùi Viện, Quận 1', destination: '32 Nguyễn Đình Chiểu, Quận 3', status: 'DELIVERED', direction: 'received', weight: '1,4' },
];
