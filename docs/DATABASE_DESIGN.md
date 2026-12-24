# Thiết kế cơ sở dữ liệu

Mô hình logic dự kiến dùng PostgreSQL.

| Thực thể | Vai trò |
| --- | --- |
| `Shipment` | Lưu mã vận đơn duy nhất, `shopOrderId` duy nhất, thông tin bàn giao, địa bàn, trạng thái và phiên bản sự kiện sàn gần nhất. |
| `ShipmentHistory` | Lưu nhiều bản ghi cho một vận đơn, gồm thao tác, trạng thái trước và sau, người thực hiện, thời điểm và lý do. |
| `DeliveryOutbox` | Lưu sự kiện cần gửi, `eventId` duy nhất, trạng thái gửi, lần thử tiếp theo và lỗi gần nhất. |
| `StaffAccount` | Lưu định danh, vai trò và địa bàn của nhân viên. |

Migration, kiểu cột và chỉ mục nghiệp vụ thuộc bước triển khai dữ liệu. Xem [mô hình dữ liệu tối thiểu](xong/09-kien-truc-va-cong-nghe.md).
