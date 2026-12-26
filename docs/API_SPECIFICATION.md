# Đặc tả API

`GET /actuator/health` đã có để kiểm tra sức khỏe backend và kết nối PostgreSQL.

Bảng dưới đây liệt kê các endpoint nghiệp vụ của MVP.

| Endpoint | Nghiệp vụ |
| --- | --- |
| `POST /auth/login` | Đăng nhập nhân viên. Đã triển khai. |
| `GET /shipments` | Liệt kê vận đơn theo quyền, trạng thái và phân trang. Đã triển khai. |
| `GET /shipments/{shipmentId}` | Xem chi tiết, lịch sử và tình trạng đồng bộ. Đã triển khai. |
| `POST /shipments/{shipmentId}/pickup` | Xác nhận lấy hàng. Đã triển khai. |
| `POST /shipments/{shipmentId}/deliver` | Xác nhận giao thành công. Đã triển khai. |
| `POST /shipments/{shipmentId}/delivery-failures` | Ghi nhận lần giao thất bại và lý do. Đã triển khai. |
| `POST /internal/order-events` | Nhận sự kiện sẵn sàng hoặc rút lại. Đã triển khai cho mock. |

Xem [đặc tả tích hợp](xong/10-dac-ta-tich-hop.md) để đối chiếu hợp đồng với WebMduc247.

## Đăng nhập nhân viên

Gửi `POST /auth/login` với JSON gồm `email` và `password`. Khi thành công, API trả `200` cùng `accessToken`, `tokenType` (`Bearer`), `expiresAt` (thời điểm UTC) và `staff` gồm `id`, `email`, `role`, `areaCode`. Phiên có hiệu lực 8 giờ. Gửi `Authorization: Bearer <accessToken>` khi gọi API vận đơn. Dữ liệu đầu vào không hợp lệ trả `400`, thông tin đăng nhập hoặc phiên không hợp lệ trả `401`.

Để tạo tài khoản demo, đặt `WEBMDUC247_INTEGRATION_MODE=mock` và `DELIVERY_DEMO_PASSWORD` trong môi trường backend trước lần khởi động đầu tiên ở chế độ này. Ba tài khoản mẫu là `courier@demo.invalid`, `drop-center@demo.invalid` và `manager@demo.invalid`, cùng địa bàn `DEMO_CITY`. Biến mật khẩu chỉ dùng khi tạo tài khoản mẫu. Ngoài chế độ mock, backend từ chối đăng nhập và phiên của các tài khoản demo.

## Tiếp nhận sự kiện trong demo

Backend mock tự tiếp nhận hai đơn `DEMO-ORDER-001` và `DEMO-ORDER-002` thuộc `DEMO-GROUP-001` khi khởi động. Hai đơn lần lượt thuộc `DEMO-SHOP-001` và `DEMO-SHOP-002`.

Để gửi thêm sự kiện cho hai đơn bằng `POST /internal/order-events`, đặt `ORDER_EVENT_WEBHOOK_TOKEN` trên backend rồi gửi giá trị này qua header `X-Order-Event-Token`. Body là JSON gồm `eventId`, `eventType`, `shopOrderId`, `groupId`, `storeId`, `status` và `version` là số nguyên từ 0 trở lên.

| `eventType` | `status` |
| --- | --- |
| `OrderReadyForShipment.v1` | `READY_TO_SHIP` |
| `OrderPreparationResumed.v1` | `PREPARING` |

`OrderPreparationResumed.v1` là tên sự kiện demo. Sự kiện sẵn sàng có thể truyền thêm `handoverMethod` là `SHOP_PICKUP` hoặc `DROP_CENTER` để thử thay đổi cách bàn giao. Backend trả `204` sau khi ghi nhận sự kiện hợp lệ. Gửi lại cùng `eventId` hoặc gửi phiên bản cũ giữ nguyên tiến độ. Một lệnh rút mới trả `409` khi sàn mock đã chấp nhận nhận kiện.

## Xem vận đơn

- `GET /shipments` nhận `status` (tùy chọn), `page` từ 0 và `size` từ 1 đến 100. Mặc định là trang 0, 20 bản ghi. Kết quả có `items`, `page`, `size`, `hasNext`. Danh sách chỉ có vận đơn trong địa bàn tài khoản và ẩn các đơn đã rút về chuẩn bị.
- `GET /shipments/{shipmentId}` trả `shipment`, `needsMoreInformation`, `history` và `sync`. Mã `shipmentId` là `id` trả về từ danh sách. `needsMoreInformation` báo thiếu thông tin để xử lý kiện. `sync.status` nhận `NOT_REQUIRED`, `PENDING`, `SYNCED` hoặc `FAILED`. `sync.label` lần lượt là `null`, **Chờ đồng bộ**, **Đã đồng bộ** hoặc **Cần kiểm tra đồng bộ**. Người quản lý cùng địa bàn có thể xem `sync.lastError` khi sàn từ chối và cần can thiệp.
- Phiên thiếu hoặc hết hạn trả `401`. Truy cập chi tiết vận đơn ngoài địa bàn trả `403`. ID không tồn tại trả `404`.

## Xác nhận lấy hàng và giao hàng

Các thao tác dưới đây dùng Bearer token và chỉ áp dụng cho vận đơn trong địa bàn của nhân viên. Kết quả thành công là `204`. Gọi lại API chi tiết để lấy trạng thái, lịch sử và tình trạng đồng bộ mới nhất.

| Thao tác | Nội dung yêu cầu | Quyền và kết quả |
| --- | --- | --- |
| `pickup` | `{"readyOrderVersion": 1}`. Dùng `shipment.readyOrderVersion` từ chi tiết vận đơn khi nhân viên xác nhận bàn giao. | `COURIER` nhận kiện `SHOP_PICKUP`. `DROP_CENTER_STAFF` nhận kiện `DROP_CENTER`. Chuyển `WAITING_PICKUP` sang `IN_TRANSIT` (**Đơn vị vận chuyển đã nhận hàng**). |
| `deliver` | Gửi yêu cầu với thân rỗng. | `COURIER` chuyển `IN_TRANSIT` sang `DELIVERED` (**Đã giao**). |
| `delivery-failures` | `{"reason": "Khách hẹn giao lại"}`. Lý do là chuỗi có nội dung. | `COURIER` ghi một lần giao thất bại. Vận đơn giữ `IN_TRANSIT` và lý do vẫn xem được sau khi giao thành công. |

- Gửi lại `pickup` với cùng phiên bản đã xác nhận hoặc `deliver` sau khi đã giao trả `204` với quyền hợp lệ. Mỗi mốc chỉ có một bản ghi lịch sử và một sự kiện outbox. Mỗi yêu cầu `delivery-failures` hợp lệ ghi một lần giao thất bại riêng.
- `400` khi dữ liệu yêu cầu sai hoặc vận đơn còn thiếu thông tin bàn giao theo `needsMoreInformation`. `401` khi phiên thiếu hoặc không hợp lệ. `403` khi sai địa bàn hoặc vai trò. `404` khi vận đơn không tồn tại. `409` khi trạng thái chưa cho phép thao tác hoặc `readyOrderVersion` đã thay đổi.
- Lịch sử dùng `PICKED_UP`, `DELIVERED` và `DELIVERY_FAILED`, có `staffAccountId` và `occurredAt`. Hai mốc lấy và giao thành công tạo sự kiện `PENDING` trong outbox. `ShipmentAccepted.v1` kèm `readyOrderVersion` của lần bàn giao đã xác nhận.
