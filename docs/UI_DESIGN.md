# Thiết kế giao diện Android

| Màn hình MVP | Nội dung và thao tác |
| --- | --- |
| Đăng nhập | Nhập thông tin tài khoản nội bộ và hiển thị lỗi xác thực. |
| Danh sách vận đơn | Lọc theo trạng thái và chọn vận đơn để xem chi tiết. |
| Chi tiết vận đơn | Hiển thị cách bàn giao, điểm lấy, điểm giao, trạng thái và lịch sử đồng bộ. Hiện thao tác tương ứng với quyền và trạng thái vận đơn. |
| Xác nhận lấy hoặc giao hàng | Xác nhận thao tác và hiển thị kết quả. Trường hợp giao thất bại cần nhập lý do. |

Ở lần mở đầu tiên, ứng dụng hiển thị splash, màn chào và ba trang giới thiệu. Nút **Bắt đầu** ở trang cuối chuyển đến màn **Đăng nhập**. Sau khi hoàn tất giới thiệu, các lần mở tiếp theo vào thẳng màn **Đăng nhập**. Màn này hiện chờ tích hợp API xác thực nhân viên. Xem yêu cầu chi tiết trong [luồng xem đơn giao](xong/03-xem-don-giao.md) và [các yêu cầu chức năng](xong/08-dac-ta-yeu-cau.md).
