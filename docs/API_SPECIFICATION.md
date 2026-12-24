# Đặc tả API

`GET /actuator/health` đã có để kiểm tra sức khỏe backend và kết nối PostgreSQL.

Các endpoint nghiệp vụ dưới đây thuộc hợp đồng dự kiến.

| Endpoint | Nghiệp vụ |
| --- | --- |
| `POST /auth/login` | Đăng nhập nhân viên. |
| `GET /shipments` | Liệt kê vận đơn theo quyền, trạng thái và phân trang. |
| `GET /shipments/{shipmentId}` | Xem chi tiết, lịch sử và tình trạng đồng bộ. |
| `POST /shipments/{shipmentId}/pickup` | Xác nhận lấy hàng. |
| `POST /shipments/{shipmentId}/deliver` | Xác nhận giao thành công. |
| `POST /shipments/{shipmentId}/delivery-failures` | Ghi nhận lần giao thất bại và lý do. |
| `POST /internal/order-events` | Nhận sự kiện từ WebMduc247. |

Xem [đặc tả tích hợp](xong/10-dac-ta-tich-hop.md) để đối chiếu hợp đồng với WebMduc247.
