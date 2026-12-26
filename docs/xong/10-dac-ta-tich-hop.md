# Đặc tả tích hợp WebMduc247

**Phiên bản:** 0.1 · Đã chốt tích hợp cho bản demo mock. Hợp đồng hiện tại được đối chiếu từ mã nguồn cục bộ. Các thay đổi và kiểm tra cho kết nối thật được ghi riêng trong tài liệu này.

## Hợp đồng cho demo mock

Backend Spring Boot tự mô phỏng WebMduc247 qua cùng luồng xử lý sự kiện mà webhook sẽ sử dụng. App Android gọi API MDucDelivery. Xác thực nhân viên, phân quyền và lưu vận đơn trong PostgreSQL chạy thực trong demo.

| Dữ liệu hoặc sự kiện | Hành vi demo |
| --- | --- |
| Bộ đơn mẫu | Hai đơn đã thanh toán trong cùng một thành phố. Một đơn chọn lấy tại shop, một đơn chọn tự mang đến điểm tiếp nhận. Mỗi đơn có mã shop, mã đơn, cách bàn giao, địa bàn và thông tin liên hệ, địa chỉ lấy/giao giả lập. |
| `OrderReadyForShipment.v1` | Bộ mô phỏng đưa `eventId`, `shopOrderId`, `groupId`, `storeId`, `status` và `version` vào luồng tiếp nhận. Backend lấy các thông tin còn thiếu từ bộ đơn mẫu để tạo hoặc kích hoạt lại vận đơn. |
| Rút trạng thái sẵn sàng | Bộ mô phỏng gửi đơn về `PREPARING` với phiên bản mới hơn. Khi báo sẵn sàng lại, dùng cùng `shopOrderId` và phiên bản mới để thử tái sử dụng vận đơn. Tên và payload của sự kiện thật sẽ chốt khi sửa WebMduc247. |
| `ShipmentAccepted.v1`, `ShipmentDelivered.v1` | Backend lưu và gửi từ outbox tới bộ mô phỏng, theo thứ tự nhận rồi giao. Bộ mô phỏng lưu kết quả theo `eventId`, hỗ trợ phản hồi thành công hoặc lỗi tạm thời để kiểm tra gửi lại. Xác nhận nhận kiện phải thuộc lần báo sẵn sàng còn hiệu lực. |
| Giao không thành công | Backend lưu lý do và thời điểm vào lịch sử vận đơn. Bộ mô phỏng giữ đơn ở `SHIPPING` cho tới khi nhận xác nhận giao thành công. |

Trong chế độ mock, `WEBMDUC247_MOCK_DELIVERY_BEHAVIOR` điều khiển đường gửi từ outbox. `NORMAL` gửi bình thường. `OFFLINE` mô phỏng lỗi kết nối ở mọi lần gửi. `TEMPORARY_ONCE` trả lỗi tạm thời trước khi xử lý ở lần đầu của mỗi sự kiện. `LOST_RESPONSE_ONCE` lưu kết quả tại sàn rồi mô phỏng mất phản hồi ở lần đầu của mỗi sự kiện được chấp nhận. Để diễn tập khôi phục kết nối, đổi `OFFLINE` sang `NORMAL` và khởi động lại backend với cùng cơ sở dữ liệu. Worker gửi lại các sự kiện đã đến hạn, giữ nguyên `eventId` và nội dung.

Trạng thái đơn và biên nhận của sàn mock được lưu trong PostgreSQL. Sàn chỉ chấp nhận lấy hàng nếu phiên bản sẵn sàng vẫn khớp. Nếu lệnh rút thắng, vận đơn đã nhận kiện giữ tiến độ thực tế, lịch sử ghi `PREPARATION_CONFLICT`, và outbox báo lỗi cần đối chiếu. Nếu sàn đã nhận kiện, lệnh rút mới trả `409`. Mốc giao chỉ được gửi sau khi mốc nhận kiện đã được đánh dấu `SENT`.

## Hợp đồng hiện có

| Chiều | Hợp đồng | Ý nghĩa |
| --- | --- | --- |
| Sàn → app | Shop gọi `POST /seller/orders/{shopOrderId}/ready-to-ship`. Order Service ghi `OrderReadyForShipment.v1` vào outbox và có thể gửi webhook khi được cấu hình. | Đơn của shop đã sẵn sàng bàn giao. Payload hiện có `shopOrderId`, `groupId`, `storeId`, `status`, `version`. |
| App → sàn | `POST /internal/delivery-events` với `ShipmentAccepted.v1`, `eventId`, `shopOrderId` và `shipmentRef`. | Order Service xác nhận lần lấy hàng và chuyển đơn sang `SHIPPING`. |
| App → sàn | Cùng endpoint với `ShipmentDelivered.v1`, `eventId`, `shopOrderId` và mã vận đơn tương ứng theo thiết kế đề xuất. | Order Service chuyển đơn đang `SHIPPING` sang `DELIVERED`. |

Các đường dẫn trên tính theo Order Service OpenAPI. Khi tích hợp cần xác minh URL truy cập thực tế, tiền tố API và cấu hình webhook đang dùng. Outbox hiện gửi nhiều loại sự kiện đơn hàng tới URL đã cấu hình, nên cần xác nhận nơi nhận hiện tại trước khi đấu nối MDucDelivery. [Đặc tả Order API](https://github.com/PhanDuc2k3/WebMduc247/blob/main/Backend/docs/api/order.openapi.yaml) · [Mã gửi outbox](https://github.com/PhanDuc2k3/WebMduc247/blob/main/Backend/services/order-service/src/service.js)

## Các điểm cần xác minh khi tích hợp thật

| Dữ liệu hoặc cấu hình | Hướng đề xuất |
| --- | --- |
| Cách bàn giao đã chọn | Người bán chọn trên WebMduc247 trước khi bấm **Sẵn sàng giao**. MDucDelivery cần nhận được lựa chọn này để hiển thị nơi nhận kiện. Payload sự kiện hiện tại chưa có trường này. Cần chốt bổ sung vào sự kiện hoặc cấp qua API tra cứu đơn giao. |
| Rút trạng thái sẵn sàng | Cần bổ sung thao tác `READY_TO_SHIP` → `PREPARING` trên WebMduc247 và sự kiện báo cho MDucDelivery. Đề xuất dùng phiên bản đơn để nhận biết thông báo cũ đến sau thao tác mới. Khi hai thao tác rút và xác nhận nhận kiện cạnh tranh, Order Service quyết định chuyển đổi hợp lệ trên trạng thái hiện tại. |
| Điểm bàn giao | Catalog Service lưu `pickup_address` trong `catalog.store_addresses` và số liên hệ ở `store_settings.contact_info.phone`. Cần xác minh cách MDucDelivery truy xuất dữ liệu này. Với cách shop tự mang kiện, cần xác định danh sách điểm tiếp nhận và cách đối chiếu thành phố của shop với điểm tiếp nhận. |
| Điểm giao và người nhận | Order Service có dữ liệu địa chỉ giao của đơn. Đề xuất truy xuất bộ dữ liệu tối thiểu qua API nội bộ theo `shopOrderId`, sau khi xác minh hoặc bổ sung hợp đồng truy xuất. |
| Đơn COD | Lần chạy thử dùng đơn đã thanh toán. Cần xác minh cách app kiểm tra điều kiện này vì sự kiện sẵn sàng hiện không chứa thông tin thanh toán. |
| Quyền tích hợp | Dùng key mock trong môi trường phát triển và demo. Khi kết nối thật, xác minh quyền gọi API nội bộ và cấp thông tin xác thực cho từng chiều gửi. |
| Nhãn sau nhận kiện | WebMduc247 đang hiển thị `SHIPPING` là **Đang giao**. Bản đầu hiển thị **Đơn vị vận chuyển đã nhận hàng** trên cả app và sàn. Cần xác định màn hình WebMduc247 phải cập nhật. |

## API tối thiểu của MDucDelivery cho demo

| Phương thức và đường dẫn | Mục đích |
| --- | --- |
| `POST /auth/login` | Đăng nhập bằng tài khoản nội bộ mẫu và tạo phiên đăng nhập cho app. |
| `POST /internal/order-events` | Điểm nhận webhook của backend. Demo có thể đưa sự kiện mẫu vào cùng luồng xử lý. |
| `GET /shipments?status=...` | Liệt kê đơn giao mà nhân viên có quyền xem, hỗ trợ lọc và phân trang. |
| `GET /shipments/{shipmentId}` | Xem chi tiết, lịch sử và tình trạng đồng bộ. |
| `POST /shipments/{shipmentId}/pickup` | Xác nhận lấy hàng. |
| `POST /shipments/{shipmentId}/deliver` | Xác nhận giao thành công. |
| `POST /shipments/{shipmentId}/delivery-failures` | Ghi nhận lần giao thất bại, kèm lý do. |

API app kiểm tra phiên đăng nhập và quyền trên từng đơn. Chi tiết vận đơn trả về trạng thái nghiệp vụ, lịch sử và tình trạng đồng bộ. Dữ liệu thiếu hoặc không hợp lệ trả `400`, thiếu xác thực trả `401`, thao tác ngoài quyền trả `403`, đơn không tồn tại trả `404` và chuyển trạng thái sai điều kiện trả `409`. Nếu lỗi gửi sang sàn xảy ra sau khi backend đã lưu thao tác, app tiếp tục hiển thị kết quả đã lưu cùng tình trạng **Chờ đồng bộ**.

## Cấu hình theo môi trường

| Nơi cấu hình | Biến và mục đích |
| --- | --- |
| App React Native (Expo) | Cấu hình URL backend MDucDelivery theo môi trường build khi triển khai HTTP client. |
| Backend MDucDelivery | Đề xuất `WEBMDUC247_INTEGRATION_MODE=mock` và `WEBMDUC247_BASE_URL` để chọn chế độ và URL. Khi gọi WebMduc247, backend lấy key từ biến môi trường và gửi qua `X-Delivery-Token` theo hợp đồng hiện có. |
| Webhook từ WebMduc247 | Order Service hiện dùng `ORDER_EVENT_WEBHOOK_URL` và `ORDER_EVENT_WEBHOOK_TOKEN`. Khi kết nối hai hệ thống, URL trỏ đến endpoint nhận sự kiện của backend vận chuyển hoặc bộ nhận hiện hữu. Backend vận chuyển lấy token đối chiếu từ cấu hình máy chủ khi nhận `X-Order-Event-Token`. |

Trong chế độ mock, backend dùng dữ liệu và phản hồi giả theo hợp đồng dự kiến. Khi chuyển sang WebMduc247 đã deploy, thay cấu hình kết nối và key trên máy chủ. URL gốc, tiền tố API nếu thay đổi theo môi trường và key thuộc cấu hình. Phương thức HTTP, đường dẫn nghiệp vụ, payload và mã lỗi thuộc hợp đồng API để hai bên kiểm thử cùng một cách.

Khi khởi tạo dự án, dùng `.env.example` để ghi tên biến và giá trị minh họa. Giá trị thật được cấp qua cấu hình môi trường triển khai.

## Xử lý gián đoạn và xung đột

- Biên nhận sự kiện đến chỉ thành công sau khi app lưu kết quả bền vững. Gửi lại sự kiện của cùng đơn giữ nguyên vận đơn và tiến độ hiện tại.
- Lỗi kết nối hoặc lỗi tạm thời khi gửi về sàn được thử lại với cùng `eventId`. Các sự kiện của cùng vận đơn được gửi theo thứ tự lấy hàng rồi giao hàng.
- Nếu sàn từ chối do sai trạng thái, sai mã vận đơn hoặc lỗi cấu hình, ghi lý do phục vụ kiểm tra và xử lý trước khi gửi các mốc tiếp theo của vận đơn đó.
- Xác nhận nhận kiện phải thuộc đúng lần shop báo sẵn sàng. Nếu shop rút về chuẩn bị rồi báo sẵn sàng lại, một xác nhận cũ gửi trễ có thể gặp lại `READY_TO_SHIP`. Cần bổ sung tham chiếu lần báo sẵn sàng vào hợp đồng và thêm ca nghiệm thu cho thứ tự này.
- Nếu thiếu dữ liệu cần thiết để đi lấy hoặc giao, đánh dấu đơn cần bổ sung thông tin trước khi cho nhân viên xác nhận bàn giao. Cách hiển thị chờ quyết định cùng FR-02.
