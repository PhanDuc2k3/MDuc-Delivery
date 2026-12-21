# Kiến trúc và công nghệ

**Phiên bản:** 0.1 · Đề xuất kỹ thuật để duyệt.

## Hiện trạng và lựa chọn

| Hạng mục | Đề xuất | Lý do |
| --- | --- | --- |
| Backend | Java, Spring Boot, Maven | Phù hợp mục tiêu thực hành Java backend và đủ cho API, nghiệp vụ vận đơn và xử lý đồng bộ. |
| Truy cập dữ liệu | PostgreSQL, Spring Data JPA, Flyway | Ràng buộc dữ liệu và giao dịch hỗ trợ chống tạo trùng, quản lý lịch sử và sự kiện cần gửi. Flyway quản lý thay đổi schema. |
| Giao diện MVP | Web responsive với React và TypeScript | Nhân viên dùng từ điện thoại qua trình duyệt. Stack frontend tương đồng với WebMduc247. |
| Xác thực | Spring Security. Cách đăng nhập và nguồn tài khoản chờ duyệt. | Kiểm tra quyền nhân viên ở backend và kiểm soát truy cập thông tin đơn. |
| Tích hợp | HTTP/JSON, webhook, outbox có lịch gửi lại | Tận dụng hợp đồng HTTP sẵn có của sàn. Cập nhật vận chuyển vẫn được lưu khi kết nối gián đoạn. |
| Môi trường và kiểm thử | Docker Compose cho local, JUnit và Testcontainers cho kiểm thử tích hợp PostgreSQL | Tạo môi trường thử nghiệm lặp lại được và kiểm tra giao dịch trên đúng loại cơ sở dữ liệu. |

Đề xuất một ứng dụng Spring Boot quản lý vận đơn, lịch sử và đồng bộ. WebMduc247 giữ dữ liệu đơn bán. MDucDelivery giữ dữ liệu vận đơn trong cơ sở dữ liệu riêng và hai bên trao đổi qua API. Phiên bản Java, Spring Boot, PostgreSQL và môi trường chạy thử sẽ được chốt khi duyệt stack.

## Tương tác hệ thống

```mermaid
flowchart LR
    Shop[Nhân viên shop] --> Market[WebMduc247]
    Buyer[Người mua] --> Market
    Market -->|Đơn sẵn sàng giao| Delivery[MDucDelivery API]
    Delivery -->|Mốc lấy và giao hàng| Market
    Staff[Nhân viên vận chuyển] --> UI[Web vận chuyển]
    UI --> Delivery
    Delivery --> DB[(PostgreSQL vận chuyển)]
```

## Vòng đời vận đơn

| Trạng thái app | Điều kiện vào trạng thái | Cập nhật trên sàn |
| --- | --- | --- |
| `WAITING_PICKUP` | Tạo vận đơn từ đơn sẵn sàng giao. | `READY_TO_SHIP` đã được sàn ghi nhận. |
| `IN_TRANSIT` | Nhân viên xác nhận lấy hàng. | Gửi sự kiện để chuyển sang `SHIPPING`. |
| `DELIVERED` | Nhân viên xác nhận giao thành công. | Gửi sự kiện để chuyển sang `DELIVERED`. |

Tên trạng thái trong app là đề xuất thiết kế. Hai hệ thống có thể hiển thị khác nhau trong khoảng thời gian còn cập nhật chờ gửi. Nếu duyệt ghi nhận giao thất bại, lịch sử lưu lần giao và vận đơn tiếp tục ở `IN_TRANSIT` để giao lại.

## Mô hình dữ liệu sơ bộ

| Thực thể | Dữ liệu chính và ràng buộc dự kiến |
| --- | --- |
| `Shipment` | ID nội bộ, `shopOrderId` duy nhất, `groupId`, `storeId`, mã vận đơn duy nhất, trạng thái, thông tin tối thiểu về điểm lấy và giao, các mốc thời gian. |
| `ShipmentHistory` | Nhiều bản ghi cho một vận đơn, gồm thao tác, trạng thái trước/sau, nguồn hoặc người thực hiện, thời điểm và lý do nếu có. |
| `DeliveryOutbox` | Nhiều sự kiện cho một vận đơn, `eventId` duy nhất, loại sự kiện, nội dung, trạng thái gửi, lần thử tiếp theo và lỗi gần nhất. |
| `StaffAccount` | Định danh người thao tác và quyền. Nguồn tài khoản và quan hệ phân công vận đơn phụ thuộc quyết định nghiệp vụ. |

Sự kiện đến được xử lý theo `shopOrderId` duy nhất. Các lệnh lấy và giao hàng kiểm tra quyền và trạng thái trong giao dịch cập nhật vận đơn. Chi tiết API, nguồn địa chỉ và cách xử lý thông tin thiếu nằm trong [đặc tả tích hợp](../chua-xong/10-dac-ta-tich-hop.md).
