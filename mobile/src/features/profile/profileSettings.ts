export const languages = { vi: 'Tiếng Việt', en: 'English' } as const;
export type ProfileLanguage = keyof typeof languages;

export const defaultNotifications = {
  general: true,
  sound: true,
  vibrate: false,
  offers: true,
  promotions: false,
  payments: true,
  cashback: false,
  updates: true,
  services: false,
  tips: false,
};

export type NotificationPreference = keyof typeof defaultNotifications;

export const defaultProfileSettings = {
  language: 'vi' as ProfileLanguage,
  dark: false,
  notifications: defaultNotifications,
  security: { remember: false, face: false, biometric: false },
  invitedFriendIds: [] as string[],
};

export const profileCopy = {
  vi: {
    profile: 'Hồ sơ', edit: 'Chỉnh sửa hồ sơ', notifications: 'Thông báo', wallet: 'Ví và thanh toán',
    security: 'Bảo mật', language: 'Ngôn ngữ', dark: 'Giao diện tối', privacy: 'Quyền riêng tư',
    invite: 'Mời bạn bè', help: 'Trung tâm trợ giúp', exit: 'Thoát bản xem thử', back: 'Quay lại',
    options: 'Tùy chọn hồ sơ', staff: 'Nhân viên giao nhận', cancel: 'Hủy', close: 'Đóng',
    avatar: 'Đổi ảnh đại diện', photoError: 'Chưa mở được thư viện ảnh. Hãy thử lại.',
    exitQuestion: 'Bạn có muốn thoát bản xem thử không?',
    exitMessage: 'Thông tin hồ sơ, tùy chọn và trạng thái lời mời sẽ được đặt lại.',
    confirmExit: 'Thoát',
    privacyIntro: 'Cách dữ liệu được dùng trong bản xem thử MDucDelivery.',
    privacySections: [
      { title: 'Thông tin bạn cung cấp', body: 'Hồ sơ dùng các thông tin bạn nhập như tên, email, số điện thoại và địa chỉ. Khi đổi ảnh đại diện, ứng dụng dùng ảnh bạn chọn trong thư viện thiết bị.' },
      { title: 'Cách dùng thông tin', body: 'Tên và ảnh đại diện xuất hiện trên Hồ sơ và Trang chủ. Các lựa chọn về giao diện, ngôn ngữ, thông báo và bảo mật dùng để minh họa cách cài đặt hoạt động.' },
      { title: 'Chia sẻ và xóa thông tin', body: 'Danh sách mời bạn bè dùng dữ liệu mẫu. Nút Mời chỉ cập nhật trạng thái trong bản xem thử. Khi thoát, ứng dụng đặt lại thông tin hồ sơ, tùy chọn và trạng thái lời mời của phiên.' },
    ],
    inviteNote: 'Danh sách mẫu để thử thao tác mời.',
    inviteAction: 'Mời', invited: 'Đã mời', shareInvite: 'Chia sẻ lời mời',
    inviteMessage: 'Mời bạn trải nghiệm ứng dụng giao nhận MDucDelivery. Hãy liên hệ người quản lý để được hướng dẫn cài đặt.',
    shareError: 'Chưa mở được bảng chia sẻ. Hãy thử lại.',
    save: 'Cập nhật', fullName: 'Họ và tên', nickname: 'Tên hiển thị', birthDate: 'Ngày sinh (DD/MM/YYYY)',
    email: 'Email', country: 'Quốc gia', phone: 'Số điện thoại', gender: 'Giới tính', address: 'Địa chỉ',
    nameError: 'Nhập họ và tên.', dateError: 'Nhập ngày sinh hợp lệ theo định dạng DD/MM/YYYY.',
    emailError: 'Nhập email hợp lệ.', phoneError: 'Nhập số điện thoại hợp lệ.',
    genders: ['Nam', 'Nữ', 'Khác', 'Không muốn cung cấp'],
    general: 'Thông báo chung', sound: 'Âm thanh', vibrate: 'Rung', offers: 'Ưu đãi đặc biệt',
    promotions: 'Khuyến mãi và giảm giá', payments: 'Thanh toán', cashback: 'Hoàn tiền',
    updates: 'Cập nhật ứng dụng', services: 'Dịch vụ mới', tips: 'Mẹo sử dụng mới',
    notificationsNote: 'Các lựa chọn này áp dụng trong phiên xem thử cài đặt thông báo.',
    remember: 'Ghi nhớ đăng nhập', face: 'Nhận diện khuôn mặt', biometric: 'Xác thực sinh trắc học',
    authenticator: 'Google Authenticator', pin: 'Đổi mã PIN', password: 'Đổi mật khẩu',
    securityNote: 'Các tùy chọn bảo mật đang ở chế độ xem thử.',
    securityMessage: 'Thao tác này sẽ khả dụng khi ứng dụng kết nối với hệ thống xác thực.',
    languageNote: 'Ngôn ngữ áp dụng cho mục Hồ sơ và các màn hình cài đặt.',
  },
  en: {
    profile: 'Profile', edit: 'Edit profile', notifications: 'Notifications', wallet: 'Wallet and payments',
    security: 'Security', language: 'Language', dark: 'Dark mode', privacy: 'Privacy',
    invite: 'Invite friends', help: 'Help center', exit: 'Exit preview', back: 'Back',
    options: 'Profile options', staff: 'Delivery staff', cancel: 'Cancel', close: 'Close',
    avatar: 'Change profile photo', photoError: 'The photo library could not open. Please try again.',
    exitQuestion: 'Are you sure you want to exit the preview?',
    exitMessage: 'Profile details, preferences, and invitation statuses will reset.',
    confirmExit: 'Exit',
    privacyIntro: 'How data is used in the MDucDelivery preview.',
    privacySections: [
      { title: 'Information you provide', body: 'Your profile uses the details you enter, such as your name, email, phone number, and address. When you change your profile photo, the app uses the image you select from your device library.' },
      { title: 'How information is used', body: 'Your name and profile photo appear on Profile and Home. Appearance, language, notification, and security preferences demonstrate how settings work.' },
      { title: 'Sharing and clearing information', body: 'The invitation list uses sample contacts. The Invite button updates the preview status. When you exit, the app resets the session’s profile details, preferences, and invitation statuses.' },
    ],
    inviteNote: 'Sample contacts for trying out invitations.',
    inviteAction: 'Invite', invited: 'Invited', shareInvite: 'Share invitation',
    inviteMessage: 'Try MDucDelivery, our delivery app. Contact your manager for installation instructions.',
    shareError: 'The share sheet could not open. Please try again.',
    save: 'Update', fullName: 'Full name', nickname: 'Display name', birthDate: 'Date of birth (DD/MM/YYYY)',
    email: 'Email', country: 'Country', phone: 'Phone number', gender: 'Gender', address: 'Address',
    nameError: 'Enter your full name.', dateError: 'Enter a valid date of birth in DD/MM/YYYY format.',
    emailError: 'Enter a valid email address.', phoneError: 'Enter a valid phone number.',
    genders: ['Male', 'Female', 'Other', 'Prefer not to say'],
    general: 'General notifications', sound: 'Sound', vibrate: 'Vibration', offers: 'Special offers',
    promotions: 'Promotions and discounts', payments: 'Payments', cashback: 'Cashback',
    updates: 'App updates', services: 'New services', tips: 'New tips',
    notificationsNote: 'These choices apply to the notification settings preview.',
    remember: 'Remember sign-in', face: 'Face recognition', biometric: 'Biometric authentication',
    authenticator: 'Google Authenticator', pin: 'Change PIN', password: 'Change password',
    securityNote: 'These security preferences are in preview.',
    securityMessage: 'This action will be available when the app connects to the authentication service.',
    languageNote: 'This language applies to Profile and its settings screens.',
  },
};

export type ProfileCopy = (typeof profileCopy)[ProfileLanguage];
