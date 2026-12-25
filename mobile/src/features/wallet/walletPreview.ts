export const walletDemoPin = '1234';
export const minTopUp = 10_000;
export const maxTopUp = 10_000_000;

export const walletMethods = [
  { id: 'paypal', title: 'PayPal', icon: 'logo-paypal', color: '#175E9D' },
  { id: 'google', title: 'Google Pay', icon: 'logo-google', color: '#306CD2' },
  { id: 'apple', title: 'Apple Pay', icon: 'logo-apple', color: '#273633' },
  { id: 'card', title: 'Thẻ mẫu •••• 4679', icon: 'card-outline', color: '#087565' },
  { id: 'extra-card', title: 'Thẻ mẫu •••• 9082', icon: 'card-outline', color: '#087565' },
] as const;

export type WalletMethod = (typeof walletMethods)[number];

export type WalletTransaction = {
  id: string;
  amount: number;
  title: string;
  description: string;
  date: Date;
};

export type WalletPreview = {
  extraCard: boolean;
  transactions: WalletTransaction[];
};

const currency = new Intl.NumberFormat('vi-VN');
const shortDate = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit' });

export function formatVnd(amount: number) {
  return `${currency.format(amount)} ₫`;
}

export function formatWalletDate(date: Date) {
  return shortDate.format(date);
}

export function isTopUpAmount(amount: number) {
  return Number.isInteger(amount) && amount >= minTopUp && amount <= maxTopUp;
}

export function createWalletPreview(): WalletPreview {
  const today = new Date();
  function daysAgo(days: number) {
    const date = new Date(today);
    date.setDate(date.getDate() - days);
    return date;
  }
  return {
    extraCard: false,
    transactions: [
      { id: 'demo-3', amount: -75_000, title: 'Thanh toán phí giao hàng', description: 'Vận đơn MD247-1084', date: daysAgo(0) },
      { id: 'demo-2', amount: 350_000, title: 'Nạp tiền thành công', description: 'Thẻ mẫu •••• 4679', date: daysAgo(1) },
      { id: 'demo-1', amount: -25_000, title: 'Thanh toán phí giao hàng', description: 'Vận đơn MD247-1082', date: daysAgo(2) },
      { id: 'demo-0', amount: 1_000_000, title: 'Số dư ban đầu', description: 'Ví mẫu MDucDelivery', date: daysAgo(4) },
    ],
  };
}

export function addPreviewTopUp(wallet: WalletPreview, amount: number, method: WalletMethod, date: Date): WalletPreview {
  return {
    ...wallet,
    transactions: [{
      id: `top-up-${wallet.transactions.length}`,
      amount,
      title: 'Nạp tiền thành công',
      description: method.title,
      date,
    }, ...wallet.transactions],
  };
}
