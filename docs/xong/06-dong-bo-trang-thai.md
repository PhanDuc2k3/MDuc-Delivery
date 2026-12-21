# Đồng bộ trạng thái với WebMduc247

**Trạng thái duyệt:** Đã chốt nghiệp vụ. Hợp đồng kỹ thuật theo tài liệu tích hợp.

Yêu cầu FR-05, FR-08 · Quyết định DEC-08, DEC-11 · Nghiệm thu UAT-05, UAT-06, UAT-09.

## Trao đổi giữa hai hệ thống

| Chiều gửi | Sự kiện | Kết quả |
| --- | --- | --- |
| WebMduc247 → MDucDelivery | `OrderReadyForShipment.v1` | App tiếp nhận đơn chờ lấy hàng. |
| WebMduc247 → MDucDelivery | Thông báo rút trạng thái sẵn sàng, cần bổ sung hợp đồng | App rút đơn khỏi danh sách chờ bàn giao. |
| MDucDelivery → WebMduc247 | `ShipmentAccepted.v1` | Sàn chuyển `READY_TO_SHIP` sang `SHIPPING`. |
| MDucDelivery → WebMduc247 | `ShipmentDelivered.v1` | Sàn chuyển `SHIPPING` sang `DELIVERED`. |

## Quy tắc đồng bộ

- App ghi nhận thao tác thực tế và lưu cập nhật cần gửi cho sàn cùng lúc. Nếu kết nối tạm thời lỗi, cập nhật chờ gửi lại với cùng `eventId`.
- Theo từng vận đơn, backend vận chuyển gửi xác nhận giao sau khi sàn đã chấp nhận xác nhận nhận kiện. Nhân viên vẫn có thể ghi nhận việc đã giao khi kết nối từ backend vận chuyển tới sàn bị gián đoạn.
- App hiển thị **Chờ đồng bộ** khi sàn chưa nhận cập nhật. Nếu sàn từ chối vì trạng thái hoặc mã vận đơn không khớp, giữ lại lý do để người vận hành kiểm tra.
- Nếu xác nhận nhận kiện và thao tác rút trạng thái xảy ra đồng thời, WebMduc247 chỉ chấp nhận một chuyển đổi từ `READY_TO_SHIP`. Nếu app đã ghi nhận nhân viên nhận kiện nhưng sàn chấp nhận rút trước, app hiển thị xung đột để người vận hành đối chiếu việc bàn giao thực tế.

## Tiêu chí nghiệm thu

- Khi kết nối phục hồi, sàn nhận được các cập nhật còn chờ theo thứ tự lấy hàng rồi giao hàng.
- Nếu sàn đã xử lý sự kiện nhưng phản hồi bị mất, gửi lại cùng `eventId` chỉ tạo một lần chuyển trạng thái trên sàn.
- Nhân viên thấy được vận đơn còn chờ đồng bộ để biết vì sao trạng thái trên sàn chưa cập nhật.

Nhân viên thấy **Chờ đồng bộ** trong chi tiết đơn. Người quản lý theo dõi và xử lý lỗi cần can thiệp.
