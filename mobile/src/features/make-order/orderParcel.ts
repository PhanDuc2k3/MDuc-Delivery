import { parsePositiveDecimal } from '../../utils/parsePositiveDecimal';
import { getPreviewRates } from '../rates/ratesPreview';
import { walletMethods } from '../wallet/walletPreview';

export const categories = ['Điện tử', 'Quần áo', 'Sách và tài liệu', 'Đồ gia dụng', 'Khác'] as const;

export const dimensions = [
  { id: 'length', label: 'Dài' },
  { id: 'width', label: 'Rộng' },
  { id: 'height', label: 'Cao' },
] as const;

export const paymentMethods = [
  { id: 'wallet', title: 'Ví của tôi', icon: 'wallet-outline', color: '#087565' },
  ...walletMethods.filter(({ id }) => id !== 'extra-card'),
] as const;

export type PaymentMethod = typeof paymentMethods[number];
export type ShippingRate = ReturnType<typeof getPreviewRates>[number];
export type OrderParcel = {
  category: typeof categories[number] | null;
  weight: string;
  length: string;
  width: string;
  height: string;
  shipping: ShippingRate['id'] | null;
};

export const emptyParcel: OrderParcel = {
  category: null, weight: '', length: '', width: '', height: '', shipping: null,
};

export function validateParcel(parcel: OrderParcel) {
  return {
    category: !parcel.category,
    weight: !parsePositiveDecimal(parcel.weight),
    dimensions: dimensions.some(({ id }) => !parsePositiveDecimal(parcel[id])),
    shipping: !parcel.shipping,
  };
}
