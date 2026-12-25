const addresses = [
  '18 Nguyễn Huệ, TP. Hồ Chí Minh',
  '24 Nguyễn Huệ, TP. Hồ Chí Minh',
  '56 Nguyễn Huệ, TP. Hồ Chí Minh',
  '32 Lê Lợi, TP. Hồ Chí Minh',
  '65 Hai Bà Trưng, TP. Hồ Chí Minh',
  '12 Điện Biên Phủ, TP. Hồ Chí Minh',
];

const services = [
  { id: 'regular', name: 'Tiêu chuẩn', delivery: '3–4 ngày', icon: 'cube-outline', base: 25000, extra: 5000 },
  { id: 'cargo', name: 'Hàng nặng', delivery: '3–5 ngày', icon: 'bus-outline', base: 35000, extra: 3000 },
  { id: 'express', name: 'Hỏa tốc', delivery: '1–2 ngày', icon: 'flash-outline', base: 49000, extra: 9000 },
] as const;

export const sampleRoute = { pickup: addresses[0], destination: addresses[3], weight: '2,2' };

export function normalizeAddress(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').trim().replace(/\s+/g, ' ');
}

export function suggestAddresses(query: string, otherAddress: string) {
  const terms = normalizeAddress(query).split(' ');
  const excluded = normalizeAddress(otherAddress);
  return addresses.filter((address) => {
    const normalized = normalizeAddress(address);
    return normalized !== excluded && terms.every((term) => normalized.includes(term));
  });
}

export function parseWeight(value: string) {
  const text = value.trim();
  if (!/^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(text)) return 0;
  const weight = Number(text.replace(',', '.'));
  return Number.isFinite(weight) && weight > 0 ? weight : 0;
}

export function getPreviewRates(weight: number) {
  const extraKg = Math.max(0, Math.ceil(weight) - 1);
  return services.map((service) => ({ ...service, amount: service.base + extraKg * service.extra }));
}
