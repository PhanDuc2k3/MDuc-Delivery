export const topics = [
  { id: 'all', label: 'Chung' },
  { id: 'account', label: 'Tài khoản' },
  { id: 'shipping', label: 'Vận đơn' },
  { id: 'cost', label: 'Cước phí' },
] as const;

export type HelpTopic = typeof topics[number]['id'];

type Question = { id: string; topic: HelpTopic; question: string; answer: string };

export const questions: readonly Question[] = [
  { id: 'about', topic: 'all', question: 'MDucDelivery là gì?', answer: 'MDucDelivery hỗ trợ nhân viên giao nhận tra cứu vận đơn, theo dõi hành trình và xử lý các mốc lấy, giao hàng.' },
  { id: 'track', topic: 'shipping', question: 'Làm sao để theo dõi vận đơn?', answer: 'Từ Trang chủ, mở ô Nhập mã vận đơn. Bạn có thể nhập, dán hoặc quét mã vạch rồi chọn kết quả để xem hành trình.' },
  { id: 'create', topic: 'shipping', question: 'Tôi có thể tự tạo đơn giao hàng không?', answer: 'Mở Tạo đơn để thử nhập thông tin người gửi, người nhận, kiện hàng và phương thức thanh toán. Đơn tạo trong bản xem thử là đơn mẫu.' },
  { id: 'estimate', topic: 'cost', question: 'Cách kiểm tra cước giao hàng?', answer: 'Mở Tra cước trên Trang chủ, nhập hai địa chỉ và khối lượng. Kết quả hiển thị cước và thời gian của các gói giao hàng minh họa.' },
  { id: 'nearby', topic: 'shipping', question: 'Tìm điểm gửi hàng gần tôi ở đâu?', answer: 'Mở Điểm gửi gần bạn. Bạn có thể chọn ghim trên bản đồ minh họa hoặc tìm theo tên, địa chỉ trong danh sách.' },
  { id: 'password', topic: 'account', question: 'Tôi quên mật khẩu thì làm gì?', answer: 'Chọn Quên mật khẩu? trên màn đăng nhập. Với tài khoản nội bộ, bạn có thể soạn yêu cầu đặt lại mật khẩu để gửi người quản lý.' },
  { id: 'account', topic: 'account', question: 'Làm sao để được cấp tài khoản?', answer: 'Mở Đăng ký, chọn hỗ trợ tài khoản và dùng nội dung yêu cầu đã soạn để liên hệ người quản lý.' },
  { id: 'no-match', topic: 'shipping', question: 'Vì sao tôi không tìm thấy vận đơn?', answer: 'Kiểm tra lại mã, bao gồm chữ, số và dấu gạch nối. Bản xem thử chỉ tra cứu các mã mẫu có trong danh sách vận đơn.' },
  { id: 'receipt', topic: 'cost', question: 'Tôi lưu biên nhận điện tử ở đâu?', answer: 'Sau khi xác nhận đơn mẫu, chọn Xem biên nhận rồi mở Tùy chọn biên nhận để lưu PDF, chia sẻ hoặc mở hộp thoại in.' },
  { id: 'payment', topic: 'cost', question: 'Thanh toán trong bản xem thử hoạt động thế nào?', answer: 'Bạn có thể chọn phương thức và xác nhận bằng PIN mẫu. Bản xem thử dùng cước minh họa và chưa thực hiện giao dịch.' },
];

export const contactChannels = [
  { label: 'Chăm sóc khách hàng', icon: 'headset-outline' },
  { label: 'WhatsApp', icon: 'logo-whatsapp' },
  { label: 'Website', icon: 'globe-outline' },
  { label: 'Facebook', icon: 'logo-facebook' },
  { label: 'X (Twitter)', icon: 'logo-twitter' },
  { label: 'Instagram', icon: 'logo-instagram' },
] as const;

function foldText(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
}

export function findQuestions(query: string, topic: HelpTopic) {
  const words = foldText(query).trim().split(/\s+/).filter(Boolean);
  const titleMatches: Question[] = [];
  const otherMatches: Question[] = [];
  for (const item of questions) {
    if (topic !== 'all' && item.topic !== topic) continue;
    const title = foldText(item.question);
    if (words.every((word) => title.includes(word))) titleMatches.push(item);
    else if (words.every((word) => `${title} ${foldText(item.answer)}`.includes(word))) otherMatches.push(item);
  }
  return [...titleMatches, ...otherMatches];
}

export function getSupportReply(text: string, hasPhoto: boolean) {
  const message = foldText(text);
  if (/mat khau|tai khoan|dang nhap/.test(message)) return 'Bạn có thể mở mục Tài khoản trong phần Câu hỏi thường gặp để xem cách đặt lại mật khẩu hoặc yêu cầu cấp tài khoản.';
  if (/cuoc|thanh toan|bien nhan/.test(message)) return 'Bạn có thể dùng Tra cước để xem mức phí mẫu. Nếu cần lưu biên nhận, mở đơn mẫu đã xác nhận và chọn Lưu PDF.';
  if (/van don|giao hang|md247/.test(message)) return 'Bạn có thể nhập mã vận đơn ở Trang chủ rồi mở kết quả để kiểm tra trạng thái và các mốc hành trình.';
  if (hasPhoto) return 'Ảnh đã được thêm vào cuộc trò chuyện mẫu. Bạn có thể mô tả thêm nội dung cần hỗ trợ.';
  return 'Bạn cần hỗ trợ về tài khoản, vận đơn hay cước phí? Mình có thể hướng bạn đến mục phù hợp trong ứng dụng.';
}
