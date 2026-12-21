# Kiến trúc và công nghệ

**Phiên bản:** 0.1 · Đã chốt kiến trúc cho bản demo mock trên Android.

## Hiện trạng và lựa chọn

| Hạng mục | Đề xuất | Lý do |
| --- | --- | --- |
| Backend | Java và Spring Boot. Dùng Maven để quản lý dự án. | Phục vụ API, nghiệp vụ vận đơn và xử lý đồng bộ. |
| Truy cập dữ liệu | PostgreSQL đã chốt. Đề xuất Spring Data JPA và Flyway. | Ràng buộc dữ liệu và giao dịch hỗ trợ chống tạo trùng, quản lý lịch sử và sự kiện cần gửi. Flyway quản lý thay đổi schema. |
| Frontend | React Native, Expo và TypeScript. Chạy thử Android trước. | Tận dụng kiến thức React cho các màn hình đăng nhập, danh sách, chi tiết và xác nhận trên điện thoại nhân viên. |
| Xác thực | Dùng tài khoản nội bộ mock khi phát triển và demo. Đề xuất Spring Security cho backend. | Kiểm thử đăng nhập và quyền theo vai trò bằng tài khoản của nhân viên giao hàng, nhân viên điểm tiếp nhận và người quản lý. |
| Tích hợp | Mô phỏng WebMduc247 ở backend Java trong chế độ demo. Dùng cùng luồng xử lý sự kiện và outbox cho demo và tích hợp thật. | App gọi cùng API MDucDelivery ở cả hai chế độ. |
| Môi trường và kiểm thử | Docker Compose cho local, JUnit và Testcontainers cho kiểm thử tích hợp PostgreSQL | Tạo môi trường thử nghiệm lặp lại được và kiểm tra giao dịch trên đúng loại cơ sở dữ liệu. |

Frontend xử lý giao diện và thao tác của nhân viên. App di động gọi API Spring Boot đang chạy. Backend kiểm tra quyền, áp dụng quy tắc chuyển trạng thái và lưu dữ liệu vận đơn trong PostgreSQL. Trong demo, backend dùng dữ liệu đơn bán và phản hồi WebMduc247 mô phỏng. Khi tích hợp thật, backend trao đổi với WebMduc247 qua HTTPS và WebMduc247 giữ dữ liệu đơn bán.

## Cấu hình phát triển và triển khai

- Môi trường phát triển và demo dùng ba tài khoản mẫu ở backend cho nhân viên giao hàng, nhân viên điểm tiếp nhận và người quản lý. Mỗi tài khoản có vai trò và địa bàn để kiểm thử quyền trên dữ liệu demo. Key tích hợp giả và dữ liệu mẫu chỉ được kích hoạt ở chế độ mock.
- App Expo dùng biến `EXPO_PUBLIC_API_BASE_URL` để trỏ đến backend MDucDelivery. Giá trị có tiền tố `EXPO_PUBLIC_` được đưa vào gói app, vì vậy cấu hình này chỉ dành cho dữ liệu công khai như URL. [Tài liệu Expo về biến môi trường](https://docs.expo.dev/guides/environment-variables/)
- Backend MDucDelivery giữ URL WebMduc247, chế độ tích hợp và key webhook theo môi trường. Hợp đồng request, response và tên header được mô tả trong [đặc tả tích hợp](../xong/10-dac-ta-tich-hop.md).

## Tương tác hệ thống

```mermaid
flowchart LR
    Shop[Nhân viên shop] --> Market[WebMduc247]
    Buyer[Người mua] --> Market
    Market -->|Đơn sẵn sàng giao| Delivery[MDucDelivery API]
    Delivery -->|Mốc lấy và giao hàng| Market
    Staff[Nhân viên vận chuyển] --> UI[App di động MDucDelivery]
    UI --> Delivery
    Delivery --> DB[(PostgreSQL vận chuyển)]
```

## Vòng đời vận đơn

| Trạng thái app | Điều kiện vào trạng thái | Cập nhật trên sàn |
| --- | --- | --- |
| `WAITING_PICKUP` | Nhận hoặc kích hoạt lại vận đơn từ đơn sẵn sàng giao. | `READY_TO_SHIP` đã được sàn ghi nhận. |
| `PREPARATION_RESUMED` | Shop đưa đơn về chuẩn bị trước khi đơn vị vận chuyển nhận kiện. App giữ lịch sử và ẩn đơn khỏi danh sách chờ bàn giao. | `PREPARING` đã được sàn ghi nhận. |
| `IN_TRANSIT` | Nhân viên xác nhận nhận kiện. Nhãn nghiệp vụ là **Đơn vị vận chuyển đã nhận hàng**. | Gửi sự kiện để chuyển sang `SHIPPING`. |
| `DELIVERED` | Nhân viên xác nhận giao thành công. | Gửi sự kiện để chuyển sang `DELIVERED`. |

Tên mã trạng thái trong app là đề xuất thiết kế. Hai hệ thống có thể hiển thị khác nhau trong khoảng thời gian còn cập nhật chờ gửi. Khi giao thất bại, lịch sử lưu lần giao và vận đơn tiếp tục ở `IN_TRANSIT` để giao lại.

## Mô hình dữ liệu tối thiểu cho demo

| Thực thể | Dữ liệu chính và ràng buộc dự kiến |
| --- | --- |
| `Shipment` | ID nội bộ, `shopOrderId` duy nhất, `groupId`, `storeId`, mã vận đơn duy nhất, phiên bản sự kiện sàn gần nhất, lần báo sẵn sàng đang hiệu lực, cách bàn giao, trạng thái, địa bàn, điểm lấy và giao, các mốc thời gian. |
| `ShipmentHistory` | Nhiều bản ghi cho một vận đơn, gồm thao tác, trạng thái trước/sau, nguồn hoặc người thực hiện, thời điểm và lý do nếu có. |
| `DeliveryOutbox` | Nhiều sự kiện cho một vận đơn, `eventId` duy nhất, loại sự kiện, nội dung, trạng thái gửi, lần thử tiếp theo và lỗi gần nhất. |
| `StaffAccount` | Định danh người thao tác, vai trò và địa bàn. Demo dùng tài khoản mẫu và giới hạn danh sách theo địa bàn và quyền. |

Sự kiện đến được xử lý theo `shopOrderId` duy nhất. Các lệnh lấy và giao hàng kiểm tra quyền và trạng thái trong giao dịch cập nhật vận đơn. Chi tiết API, nguồn địa chỉ và cách xử lý thông tin thiếu nằm trong [đặc tả tích hợp](../xong/10-dac-ta-tich-hop.md).
