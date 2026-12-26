# MDucDelivery

Hồ sơ phân tích dự án giao hàng cơ bản tích hợp WebMduc247 · v0.1.

- `chua-xong/` chứa tài liệu đang soạn hoặc chờ hai bên duyệt.
- `xong/` chứa tài liệu đã được hai bên chốt. Hiện có **10/12** tài liệu đã chốt.

## Tài liệu theo chủ đề

- [Yêu cầu](REQUIREMENTS.md) và [quy tắc nghiệp vụ](BUSINESS_RULES.md)
- [Thiết kế hệ thống](SYSTEM_DESIGN.md) và [thiết kế cơ sở dữ liệu](DATABASE_DESIGN.md)
- [Đặc tả API](API_SPECIFICATION.md) và [thiết kế giao diện](UI_DESIGN.md)
- [Bàn giao API cho app Android](APP_API_HANDOFF.md)
- [Lộ trình](ROADMAP.md)

## Thứ tự duyệt

Các mục còn mở được tổng hợp ở [sổ quyết định và rủi ro](chua-xong/12-so-quyet-dinh-va-rui-ro.md#câu-hỏi-còn-lại-sau-lượt-duyệt-mvp). Thành phố và điểm tiếp nhận cụ thể được theo dõi trong kế hoạch chạy thử.

| STT | Tài liệu | Nội dung cần chốt | Trạng thái |
| --- | --- | --- | --- |
| 01 | [Tổng quan và phạm vi](xong/01-tong-quan-va-pham-vi.md) | Mục tiêu, tác nhân và phạm vi bản đầu. | Đã chốt |
| 02 | [Tiếp nhận đơn chờ lấy hàng](xong/02-tiep-nhan-don.md) | Mốc tạo vận đơn và quy tắc một đơn của shop tương ứng một vận đơn. | Đã chốt |
| 03 | [Xem danh sách và chi tiết đơn giao](xong/03-xem-don-giao.md) | Thông tin cần hiển thị và quyền xem đơn. | Đã chốt |
| 04 | [Xác nhận đơn vị vận chuyển đã nhận hàng](xong/04-xac-nhan-lay-hang.md) | Điều kiện xác nhận tại shop hoặc điểm tiếp nhận và bằng chứng bàn giao. | Đã chốt |
| 05 | [Xác nhận đã giao hàng](xong/05-xac-nhan-giao-hang.md) | Điều kiện giao thành công và bằng chứng giao. | Đã chốt |
| 06 | [Đồng bộ trạng thái với WebMduc247](xong/06-dong-bo-trang-thai.md) | Trạng thái hiển thị và cách xử lý cập nhật chậm hoặc lỗi. | Đã chốt |
| 07 | [Ghi nhận giao không thành công](xong/07-giao-khong-thanh-cong.md) | Ghi lý do và cho phép giao lại trong bản đầu. | Đã chốt |
| 08 | [Đặc tả yêu cầu phần mềm](xong/08-dac-ta-yeu-cau.md) | Tổng hợp các yêu cầu, quy tắc và tiêu chí sau khi duyệt từng chức năng. | Đã chốt |
| 09 | [Kiến trúc và công nghệ](xong/09-kien-truc-va-cong-nghe.md) | Spring Boot, PostgreSQL, app Android và mô hình dữ liệu tối thiểu. | Đã chốt cho demo mock |
| 10 | [Đặc tả tích hợp](xong/10-dac-ta-tich-hop.md) | Hợp đồng API demo, dữ liệu mẫu và cấu hình mock ở backend. | Đã chốt cho demo mock |
| 11 | [Kế hoạch triển khai và nghiệm thu](chua-xong/11-ke-hoach-va-nghiem-thu.md) | Các mốc thực hiện và ca kiểm thử nghiệm thu. | Chờ duyệt |
| 12 | [Sổ quyết định và rủi ro](chua-xong/12-so-quyet-dinh-va-rui-ro.md) | Cập nhật sau mỗi lượt duyệt và rà soát toàn bộ ở cuối. | Đang cập nhật |

## Cách chuyển tài liệu sang `xong/`

1. Duyệt nội dung và chốt các câu hỏi còn mở của file.
2. Ghi quyết định vào file và sổ quyết định. Ghi rõ hạng mục dời sang giai đoạn sau nếu có.
3. Giữ số thứ tự và tên file khi chuyển sang `xong/`. Cập nhật trạng thái, số lượng đã chốt và các liên kết trỏ tới file.
