# Quy tắc nghiệp vụ

| Quy tắc | Cách áp dụng |
| --- | --- |
| Một vận đơn cho mỗi đơn của shop | Dùng `shopOrderId` làm khóa nghiệp vụ. Khi shop báo sẵn sàng lại, cập nhật vận đơn đã có. |
| Bàn giao đúng vai trò | Nhân viên điểm tiếp nhận xác nhận kiện shop mang tới. Nhân viên giao hàng xác nhận kiện lấy tại shop và giao cho khách. |
| Chuyển trạng thái theo thứ tự | Kiện chuyển từ `WAITING_PICKUP` sang `IN_TRANSIT` khi nhận hàng và sang `DELIVERED` khi giao thành công. |
| Shop rút lại trước khi nhận kiện | Chuyển sang `PREPARATION_RESUMED`, lưu lịch sử và ẩn khỏi danh sách chờ bàn giao. |
| Giao thất bại | Lưu lần giao và lý do, giữ trạng thái `IN_TRANSIT` để xử lý lần tiếp theo. |
| Đồng bộ qua outbox | Ghi lịch sử và sự kiện cần gửi trong giao dịch. Gửi theo thứ tự và thử lại khi gặp lỗi tạm thời. |

Xem các luồng và điều kiện nghiệm thu trong [đặc tả nghiệp vụ](xong/08-dac-ta-yeu-cau.md).
