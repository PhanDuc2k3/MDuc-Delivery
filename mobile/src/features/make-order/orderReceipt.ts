import { formatVnd } from '../wallet/walletPreview';
import { type OrderContact } from './orderContact';
import { type OrderParcel, type PaymentMethod, type ShippingRate } from './orderParcel';

export type OrderSummary = {
  sender: OrderContact;
  receiver: OrderContact;
  parcel: OrderParcel;
  payment: PaymentMethod;
  rate: ShippingRate;
};

export type OrderReceipt = OrderSummary & { id: string; createdAt: Date };

type ReceiptSection = { title: string; rows: { label: string; value: string }[] };

export function getOrderSections({ sender, receiver, parcel, payment, rate }: OrderSummary): ReceiptSection[] {
  function contactSection(title: string, contact: OrderContact): ReceiptSection {
    const phone = contact.phone.trim();
    return { title, rows: [
      { label: 'Họ tên', value: contact.name.trim() },
      { label: 'Điện thoại', value: phone.startsWith('+') ? phone : `${phone} (${contact.region.code})` },
      { label: 'Email', value: contact.email.trim() },
      { label: 'Địa chỉ', value: `${contact.address.trim()}, ${contact.city.trim()}` },
    ] };
  }

  return [
    contactSection('Người gửi', sender),
    contactSection('Người nhận', receiver),
    { title: 'Kiện hàng', rows: [
      { label: 'Loại hàng', value: parcel.category ?? '' },
      { label: 'Khối lượng', value: `${parcel.weight.trim()} kg` },
      { label: 'Kích thước', value: `${parcel.length.trim()} × ${parcel.width.trim()} × ${parcel.height.trim()} cm` },
    ] },
    { title: 'Giao hàng và thanh toán', rows: [
      { label: 'Gói giao', value: `${rate.name} · ${rate.delivery}` },
      { label: 'Cước minh họa', value: formatVnd(rate.amount) },
      { label: 'Phương thức', value: payment.title },
    ] },
  ];
}

export function createOrderReceipt(summary: OrderSummary): OrderReceipt {
  const createdAt = new Date();
  return { ...summary, id: String(createdAt.getTime()), createdAt };
}

const receiptDate = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
export const receiptNotice = 'Biên nhận mẫu. Chưa phát sinh thanh toán hoặc vận đơn thật.';

export function getReceiptSections(receipt: OrderReceipt): ReceiptSection[] {
  return [...getOrderSections(receipt), { title: 'Xác nhận', rows: [
    { label: 'Mã biên nhận', value: receipt.id },
    { label: 'Thời gian', value: receiptDate.format(receipt.createdAt) },
    { label: 'Trạng thái', value: 'Đã xác nhận mẫu' },
  ] }];
}

// Code 39 wide/narrow masks for decimal digits and the start/stop symbol.
const digitMasks = [0x034, 0x121, 0x061, 0x160, 0x031, 0x130, 0x070, 0x025, 0x124, 0x064];
const startStopMask = 0x094;

export function getBarcodeRuns(id: string) {
  const masks = [startStopMask, ...Array.from(id, (digit) => digitMasks[Number(digit)]), startStopMask];
  return masks.flatMap((mask, index) => {
    const runs = Array.from({ length: 9 }, (_, bit) => ({ dark: bit % 2 === 0, width: mask & (1 << (8 - bit)) ? 3 : 1 }));
    return index < masks.length - 1 ? [...runs, { dark: false, width: 1 }] : runs;
  });
}
