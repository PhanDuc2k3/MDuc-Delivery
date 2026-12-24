# Thiết kế giao diện Android

| Màn hình MVP | Nội dung và thao tác |
| --- | --- |
| Đăng nhập | Nhập tài khoản nội bộ và mật khẩu. Có tùy chọn ghi nhớ tên tài khoản trên thiết bị. |
| Đăng ký | Nhập email, mật khẩu và xác nhận mật khẩu. Khi hệ thống chưa hỗ trợ tạo tài khoản, giao diện dẫn đến luồng yêu cầu cấp tài khoản. |
| Hỗ trợ tài khoản | Soạn và sao chép yêu cầu cấp tài khoản hoặc đặt lại mật khẩu để gửi cho người quản lý. |
| Danh sách vận đơn | Lọc theo trạng thái và chọn vận đơn để xem chi tiết. |
| Chi tiết vận đơn | Hiển thị cách bàn giao, điểm lấy, điểm giao, trạng thái và lịch sử đồng bộ. Hiện thao tác tương ứng với quyền và trạng thái vận đơn. |
| Xác nhận lấy hoặc giao hàng | Xác nhận thao tác và hiển thị kết quả. Trường hợp giao thất bại cần nhập lý do. |

Ở lần mở đầu tiên, ứng dụng hiển thị splash, màn chào và ba trang giới thiệu. Nút **Bắt đầu** ở trang cuối chuyển đến màn chọn cách truy cập. Sau khi hoàn tất giới thiệu, các lần mở tiếp theo vào thẳng màn này. Biểu mẫu đăng nhập và đăng ký kiểm tra dữ liệu nhập tại chỗ. Các lựa chọn Facebook, Google và Apple hiển thị trạng thái chờ tích hợp khi được chọn. Xem yêu cầu chi tiết trong [luồng xem đơn giao](xong/03-xem-don-giao.md) và [các yêu cầu chức năng](xong/08-dac-ta-yeu-cau.md).
