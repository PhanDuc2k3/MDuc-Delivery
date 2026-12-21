# Đồng bộ trạng thái với WebMduc247

**Trạng thái duyệt:** Chờ duyệt.

Yêu cầu FR-05 · Quyết định DEC-08 · Nghiệm thu UAT-05, UAT-06.

## Trao đổi giữa hai hệ thống

| Chiều gửi | Sự kiện hiện có | Kết quả |
| --- | --- | --- |
| WebMduc247 → MDucDelivery | `OrderReadyForShipment.v1` | App tiếp nhận đơn chờ lấy hàng. |
| MDucDelivery → WebMduc247 | `ShipmentAccepted.v1` | Sàn chuyển `READY_TO_SHIP` sang `SHIPPING`. |
| MDucDelivery → WebMduc247 | `ShipmentDelivered.v1` | Sàn chuyển `SHIPPING` sang `DELIVERED`. |

## Quy tắc đề xuất

- App ghi nhận thao tác thực tế và lưu cập nhật cần gửi cho sàn cùng lúc. Nếu kết nối tạm thời lỗi, cập nhật chờ gửi lại với cùng `eventId`.
- Theo từng vận đơn, app gửi xác nhận giao sau khi sàn đã chấp nhận xác nhận lấy hàng. Nhân viên vẫn có thể ghi nhận việc đã giao trong app nếu kết nối đang gián đoạn.
- App hiển thị **Chờ đồng bộ** khi sàn chưa nhận cập nhật. Nếu sàn từ chối vì trạng thái hoặc mã vận đơn không khớp, giữ lại lý do để người vận hành kiểm tra.

## Tiêu chí nghiệm thu

- Khi kết nối phục hồi, sàn nhận được các cập nhật còn chờ theo thứ tự lấy hàng rồi giao hàng.
- Nếu sàn đã xử lý sự kiện nhưng phản hồi bị mất, gửi lại cùng `eventId` chỉ tạo một lần chuyển trạng thái trên sàn.
- Nhân viên thấy được vận đơn còn chờ đồng bộ để biết vì sao trạng thái trên sàn chưa cập nhật.

## Cần duyệt

- Bản đầu có hiển thị tình trạng đồng bộ ngay trong chi tiết đơn giao, hay giao lỗi đồng bộ cho người quản trị theo dõi?
