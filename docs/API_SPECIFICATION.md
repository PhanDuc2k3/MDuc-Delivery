# Đặc tả API

`GET /actuator/health` đã có để kiểm tra sức khỏe backend và kết nối PostgreSQL.

Bảng dưới đây liệt kê các endpoint nghiệp vụ của MVP.

| Endpoint | Nghiệp vụ |
| --- | --- |
| `POST /auth/login` | Đăng nhập nhân viên. Đã triển khai. |
| `GET /shipments` | Liệt kê vận đơn theo quyền, trạng thái và phân trang. Đã triển khai. |
| `GET /shipments/{shipmentId}` | Xem chi tiết, lịch sử và tình trạng đồng bộ. Đã triển khai. |
| `POST /shipments/{shipmentId}/pickup` | Xác nhận lấy hàng. |
| `POST /shipments/{shipmentId}/deliver` | Xác nhận giao thành công. |
| `POST /shipments/{shipmentId}/delivery-failures` | Ghi nhận lần giao thất bại và lý do. |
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

`OrderPreparationResumed.v1` là tên sự kiện demo. Sự kiện sẵn sàng có thể truyền thêm `handoverMethod` là `SHOP_PICKUP` hoặc `DROP_CENTER` để thử thay đổi cách bàn giao. Backend trả `204` sau khi ghi nhận sự kiện hợp lệ. Gửi lại cùng `eventId` hoặc gửi phiên bản cũ giữ nguyên tiến độ.

## Xem vận đơn

- `GET /shipments` nhận `status` (tùy chọn), `page` từ 0 và `size` từ 1 đến 100. Mặc định là trang 0, 20 bản ghi. Kết quả có `items`, `page`, `size`, `hasNext`. Danh sách chỉ có vận đơn trong địa bàn tài khoản và ẩn các đơn đã rút về chuẩn bị.
- `GET /shipments/{shipmentId}` trả `shipment`, `needsMoreInformation`, `history` và `sync`. Mã `shipmentId` là `id` trả về từ danh sách. `needsMoreInformation` báo thiếu thông tin để xử lý kiện. `sync.status` nhận `NOT_REQUIRED`, `PENDING`, `SYNCED` hoặc `FAILED`. Người quản lý cùng địa bàn có thể xem `sync.lastError` khi gửi thất bại.
- Phiên thiếu hoặc hết hạn trả `401`. Truy cập chi tiết vận đơn ngoài địa bàn trả `403`. ID không tồn tại trả `404`.
