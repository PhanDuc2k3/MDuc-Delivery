import type { ChatMessage } from '../../components/ChatConversation';

export const inboxContacts = [
  { id: 'an', name: 'Nguyễn An', portrait: 0 },
  { id: 'chau', name: 'Trần Minh Châu', portrait: 1 },
  { id: 'huy', name: 'Lê Quang Huy', portrait: 2 },
  { id: 'anh', name: 'Phạm Ngọc Anh', portrait: 3 },
  { id: 'nam', name: 'Võ Hoàng Nam', portrait: 4 },
  { id: 'mai', name: 'Bùi Thanh Mai', portrait: 5 },
  { id: 'long', name: 'Đặng Đức Long', portrait: 6 },
  { id: 'tam', name: 'Đỗ Minh Tâm', portrait: 7 },
  { id: 'duc', name: 'Hồ Minh Đức', portrait: 8 },
] as const;

export type InboxContact = (typeof inboxContacts)[number];
export type InboxMessage = ChatMessage & { sentAt: number; outgoing?: boolean };
export type InboxThread = { contact: InboxContact; unread: number; messages: InboxMessage[] };
export type InboxCall = {
  id: string;
  contact: InboxContact;
  startedAt: number;
  kind: 'outgoing' | 'incoming' | 'missed';
  duration?: number;
};

const otherThreads = [
  { text: 'Mình đã nhận được kiện rồi, cảm ơn bạn!', minutesAgo: 46, unread: 1 },
  { text: 'Mình tới điểm lấy hàng trong 5 phút nữa.', minutesAgo: 90, unread: 1 },
  { text: 'Bạn có thể gọi mình khi đến nơi nhé.', minutesAgo: 1440, unread: 1 },
  { text: 'Mình đã kiểm tra địa chỉ giao hàng.', minutesAgo: 2880, unread: 0 },
  { text: 'Cửa hàng sẽ bàn giao kiện vào buổi sáng.', minutesAgo: 4320, unread: 0 },
  { text: 'Cảm ơn bạn đã cập nhật vận đơn.', minutesAgo: 5760, unread: 0 },
  { text: 'Mình đã gửi lại ảnh kiện hàng.', minutesAgo: 7200, unread: 0 },
  { text: 'Hẹn bạn ở quầy nhận hàng.', minutesAgo: 8640, unread: 0 },
];

const callSamples = [
  { portrait: 0, kind: 'outgoing', minutesAgo: 32, duration: 81 },
  { portrait: 2, kind: 'incoming', minutesAgo: 116, duration: 44 },
  { portrait: 4, kind: 'outgoing', minutesAgo: 1460, duration: 62 },
  { portrait: 3, kind: 'missed', minutesAgo: 1855 },
  { portrait: 1, kind: 'incoming', minutesAgo: 2900, duration: 95 },
  { portrait: 6, kind: 'outgoing', minutesAgo: 4350, duration: 26 },
  { portrait: 5, kind: 'missed', minutesAgo: 4380 },
  { portrait: 7, kind: 'incoming', minutesAgo: 6010, duration: 117 },
  { portrait: 8, kind: 'outgoing', minutesAgo: 7280, duration: 59 },
] as const;

const timeFormatter = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false });
const dateFormatter = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

export function formatInboxDate(timestamp: number, today: Date, showTime = false) {
  const date = new Date(timestamp);
  if (date.toDateString() === today.toDateString()) return showTime ? timeFormatter.format(date) : 'Hôm nay';
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return 'Hôm qua';
  return dateFormatter.format(date);
}

export function formatCallDuration(secondsElapsed: number) {
  const minutes = String(Math.floor(secondsElapsed / 60)).padStart(2, '0');
  const seconds = String(secondsElapsed % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export function normalizeInboxSearch(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
}

export function createInboxPreview(now = Date.now()) {
  function message(text: string, minutesAgo: number, outgoing = false): InboxMessage {
    const sentAt = now - minutesAgo * 60_000;
    return { text, sentAt, time: timeFormatter.format(sentAt), outgoing };
  }

  const threads: InboxThread[] = [
    {
      contact: inboxContacts[0],
      unread: 2,
      messages: [
        message('Chào An! 👋', 19, true),
        message('Tiệm Mộc đã chuẩn bị kiện MD247-1086.', 18, true),
        message('Chào bạn, mình nhận thông tin rồi.', 17),
        message('Mình đang trên đường đến lấy kiện nhé. 📦', 16),
      ],
    },
    ...otherThreads.map(({ text, minutesAgo, unread }, index) => ({
      contact: inboxContacts[index + 1],
      unread,
      messages: [message(text, minutesAgo)],
    })),
  ];

  const calls: InboxCall[] = callSamples.map((call, index) => ({
    id: `sample-${index}`,
    contact: inboxContacts[call.portrait],
    kind: call.kind,
    startedAt: now - call.minutesAgo * 60_000,
    duration: 'duration' in call ? call.duration : undefined,
  }));

  return { threads, calls };
}

export type InboxPreview = ReturnType<typeof createInboxPreview>;
