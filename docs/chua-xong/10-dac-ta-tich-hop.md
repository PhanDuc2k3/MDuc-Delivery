# Đặc tả tích hợp WebMduc247

**Phiên bản:** 0.1 · Hợp đồng hiện có đã được đối chiếu qua mã nguồn cục bộ. Phần đề xuất cần kiểm tra với môi trường thử nghiệm.

## Hợp đồng hiện có

| Chiều | Hợp đồng | Ý nghĩa |
| --- | --- | --- |
| Sàn → app | Shop gọi `POST /seller/orders/{shopOrderId}/ready-to-ship`. Order Service ghi `OrderReadyForShipment.v1` vào outbox và có thể gửi webhook khi được cấu hình. | Đơn của shop đã sẵn sàng bàn giao. Payload hiện có `shopOrderId`, `groupId`, `storeId`, `status`, `version`. |
| App → sàn | `POST /internal/delivery-events` với `ShipmentAccepted.v1`, `eventId`, `shopOrderId` và `shipmentRef`. | Order Service xác nhận lần lấy hàng và chuyển đơn sang `SHIPPING`. |
| App → sàn | Cùng endpoint với `ShipmentDelivered.v1`, `eventId`, `shopOrderId` và mã vận đơn tương ứng theo thiết kế đề xuất. | Order Service chuyển đơn đang `SHIPPING` sang `DELIVERED`. |

Các đường dẫn trên tính theo Order Service OpenAPI. Khi tích hợp cần xác minh URL truy cập thực tế, tiền tố API và cấu hình webhook đang dùng. Outbox hiện gửi nhiều loại sự kiện đơn hàng tới URL đã cấu hình, nên cần xác nhận nơi nhận hiện tại trước khi đấu nối MDucDelivery. [Đặc tả Order API](https://github.com/PhanDuc2k3/WebMduc247/blob/main/Backend/docs/api/order.openapi.yaml) · [Mã gửi outbox](https://github.com/PhanDuc2k3/WebMduc247/blob/main/Backend/services/order-service/src/service.js)

## Khoảng trống cần chốt

| Dữ liệu hoặc cấu hình | Hướng đề xuất |
| --- | --- |
| Điểm lấy hàng và liên hệ shop | Xác nhận nguồn địa chỉ bàn giao cho mỗi shop. Nếu một shop có nhiều điểm lấy hàng, cần chốt cách chọn điểm cho MVP. |
| Điểm giao và người nhận | Order Service có dữ liệu địa chỉ giao của đơn. Đề xuất truy xuất bộ dữ liệu tối thiểu qua API nội bộ theo `shopOrderId`, sau khi xác minh hoặc bổ sung hợp đồng truy xuất. |
| Đơn COD | Chốt điều kiện cho phép tiếp nhận và nguồn kiểm tra điều kiện. Sự kiện sẵn sàng hiện không chứa thông tin thanh toán. |
| Quyền tích hợp | Kiểm tra webhook nguồn và quyền gọi API nội bộ trên môi trường thử nghiệm, cấp thông tin xác thực riêng theo chiều gửi. |

## API dự kiến của MDucDelivery

| Phương thức và đường dẫn đề xuất | Mục đích |
| --- | --- |
| `POST /internal/order-events` | Tiếp nhận và lưu kết quả xử lý `OrderReadyForShipment.v1`. |
| `GET /shipments?status=...` | Liệt kê đơn giao mà nhân viên có quyền xem, hỗ trợ lọc và phân trang. |
| `GET /shipments/{shipmentId}` | Xem chi tiết, lịch sử và tình trạng đồng bộ. |
| `POST /shipments/{shipmentId}/pickup` | Xác nhận lấy hàng. |
| `POST /shipments/{shipmentId}/deliver` | Xác nhận giao thành công. |

## Xử lý gián đoạn và xung đột

- Biên nhận sự kiện đến chỉ thành công sau khi app lưu kết quả bền vững. Gửi lại sự kiện của cùng đơn giữ nguyên vận đơn và tiến độ hiện tại.
- Lỗi kết nối hoặc lỗi tạm thời khi gửi về sàn được thử lại với cùng `eventId`. Các sự kiện của cùng vận đơn được gửi theo thứ tự lấy hàng rồi giao hàng.
- Nếu sàn từ chối do sai trạng thái, sai mã vận đơn hoặc lỗi cấu hình, ghi lý do phục vụ kiểm tra và xử lý trước khi gửi các mốc tiếp theo của vận đơn đó.
- Nếu thiếu dữ liệu cần thiết để đi lấy hoặc giao, đánh dấu đơn cần bổ sung thông tin trước khi cho nhân viên xác nhận bàn giao. Cách hiển thị chờ quyết định cùng FR-02.
