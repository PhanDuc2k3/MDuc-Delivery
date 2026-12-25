export const dialingRegions = [
  { id: 'VN', name: 'Việt Nam', flag: '🇻🇳', code: '+84' },
  { id: 'US', name: 'Hoa Kỳ', flag: '🇺🇸', code: '+1' },
  { id: 'SG', name: 'Singapore', flag: '🇸🇬', code: '+65' },
  { id: 'TH', name: 'Thái Lan', flag: '🇹🇭', code: '+66' },
] as const;

export type DialingRegion = typeof dialingRegions[number];

export const contactFields = ['name', 'phone', 'email', 'city', 'address'] as const;
export type ContactField = typeof contactFields[number];
export type OrderContact = Record<ContactField, string> & { region: DialingRegion };

export const emptyContact: OrderContact = {
  name: '', phone: '', email: '', city: '', address: '', region: dialingRegions[0],
};

export function isContactEdited(contact: OrderContact) {
  return contact.region !== emptyContact.region || contactFields.some((field) => !!contact[field].trim());
}

export function validateContact({ name, phone, email, city, address, region }: OrderContact) {
  const enteredPhone = phone.trim();
  const digits = enteredPhone.replace(/\D/g, '');
  const international = enteredPhone.startsWith('+');
  const code = region.code.slice(1);
  const phoneLength = international ? digits.length - code.length : digits.length;
  const totalLength = international ? digits.length : digits.length + code.length;
  const phoneError = !enteredPhone ? 'Nhập số điện thoại.'
    : !/^\+?[\d\s().-]+$/.test(enteredPhone) ? 'Kiểm tra lại số điện thoại.'
      : international && !digits.startsWith(code) ? `Số điện thoại phải khớp với mã vùng ${region.code}.`
        : phoneLength < 7 || totalLength > 15 ? 'Kiểm tra lại số điện thoại.' : undefined;

  return {
    name: name.trim() ? undefined : 'Nhập họ và tên.',
    phone: phoneError,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? undefined : 'Nhập email hợp lệ.',
    city: city.trim() ? undefined : 'Nhập tỉnh hoặc thành phố.',
    address: address.trim() ? undefined : 'Nhập địa chỉ chi tiết.',
  };
}
