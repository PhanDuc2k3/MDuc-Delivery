# Đặc tả yêu cầu phần mềm

**Phiên bản:** 0.1 · Dự thảo để duyệt. “MVP” là mức ưu tiên đề xuất cho bản đầu. “Chờ duyệt” là tính năng hoặc chính sách cần quyết định trước khi triển khai.

## Yêu cầu chức năng

| Mã | Yêu cầu và kết quả mong đợi | Ưu tiên | Chi tiết | Nghiệm thu |
| --- | --- | --- | --- | --- |
| FR-01 | Tiếp nhận đơn sẵn sàng giao và tạo một vận đơn cho `shopOrderId`. | MVP | [Tiếp nhận đơn](../chua-xong/02-tiep-nhan-don.md) | UAT-01, UAT-02 |
| FR-02 | Nhân viên xem và lọc các đơn được phép xử lý, mở chi tiết để xem điểm lấy, điểm giao và trạng thái. | MVP | [Xem đơn giao](../chua-xong/03-xem-don-giao.md) | UAT-03, UAT-07 |
| FR-03 | Ghi nhận lấy hàng từ shop, người thực hiện và thời điểm. | MVP | [Xác nhận lấy hàng](../chua-xong/04-xac-nhan-lay-hang.md) | UAT-01, UAT-04 |
| FR-04 | Ghi nhận giao thành công sau khi đã lấy hàng, kèm người thực hiện và thời điểm. | MVP | [Xác nhận giao hàng](../chua-xong/05-xac-nhan-giao-hang.md) | UAT-01, UAT-04 |
| FR-05 | Gửi trạng thái về sàn đúng thứ tự; lưu cập nhật cần gửi lại và hiển thị lỗi cần xử lý. | MVP | [Đồng bộ](../chua-xong/06-dong-bo-trang-thai.md) | UAT-05, UAT-06 |
| FR-06 | Ghi lý do và lịch sử giao không thành công, cho phép ghi nhận lần giao tiếp theo. | Chờ duyệt | [Giao không thành công](../chua-xong/07-giao-khong-thanh-cong.md) | UAT-08 |
| FR-07 | Xác thực nhân viên trước khi truy cập app và kiểm tra quyền trên từng thao tác vận đơn. | MVP | [Xem đơn giao](../chua-xong/03-xem-don-giao.md), [kiến trúc](../chua-xong/09-kien-truc-va-cong-nghe.md) | UAT-07 |

## Quy tắc nghiệp vụ

| Mã | Quy tắc đề xuất |
| --- | --- |
| BR-01 | Một `shopOrderId` tương ứng một vận đơn trong MVP. `groupId` dùng để tham chiếu nhóm mua hàng gồm nhiều shop. |
| BR-02 | Chỉ xác nhận lấy khi vận đơn chờ lấy, và chỉ xác nhận giao khi vận đơn đang giao. Hai nhân viên thao tác đồng thời chỉ tạo một lần chuyển trạng thái. |
| BR-03 | Trạng thái vận đơn và tình trạng gửi cập nhật về sàn được lưu riêng. Lỗi mạng giữ vận đơn ở trạng thái nghiệp vụ đã ghi nhận. |
| BR-04 | Khi đã ghi nhận lấy hàng, mã vận đơn dùng gửi về sàn giữ ổn định qua các lần gửi lại. |
| BR-05 | Nếu chọn FR-06, mỗi lần giao thất bại cần lý do và được ghi vào lịch sử. Sàn giữ `SHIPPING` trong lúc chờ giao lại. |

## Yêu cầu phi chức năng

| Mã | Yêu cầu | Cách kiểm chứng |
| --- | --- | --- |
| NFR-01 | Ghi trạng thái, lịch sử và sự kiện cần gửi trong cùng giao dịch dữ liệu. | Chủ động làm lỗi giữa chừng và kiểm tra dữ liệu không bị ghi dở. |
| NFR-02 | Trao đổi giữa hai hệ thống qua HTTPS khi triển khai. Khóa tích hợp được cấp qua cấu hình môi trường. | Kiểm tra cấu hình thử nghiệm, từ chối yêu cầu thiếu thông tin xác thực. |
| NFR-03 | Giới hạn dữ liệu người nhận theo quyền xử lý đơn. Log vận hành chỉ dùng mã tham chiếu và mã lỗi khi có thể. | Thử truy cập bằng tài khoản thiếu quyền và kiểm tra log khi xử lý lỗi. |
| NFR-04 | Tra cứu được lịch sử theo mã vận đơn, thời điểm, người thao tác và kết quả gửi sang sàn. | Đối chiếu lịch sử với UAT-01 và UAT-06. |
| NFR-05 | Giao diện dùng được trên trình duyệt điện thoại để thao tác tại điểm lấy và điểm giao. | Chạy luồng nghiệp vụ qua điện thoại ở môi trường thử nghiệm. |

Chỉ tiêu độ trễ, tải dự kiến và thời gian lưu dữ liệu sẽ được chốt sau khi biết quy mô chạy thử và môi trường triển khai. Mọi thay đổi phạm vi được ghi trong [sổ quyết định](../chua-xong/12-so-quyet-dinh-va-rui-ro.md).
