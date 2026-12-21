# Tiếp nhận đơn chờ lấy hàng

**Trạng thái duyệt:** Đã chốt.

Yêu cầu FR-01, FR-08 · Quyết định DEC-02, DEC-11 · Nghiệm thu UAT-01, UAT-02, UAT-09.

## Luồng đã chốt

1. Shop đóng gói, chọn cách bàn giao và bấm **Sẵn sàng giao** trên WebMduc247.
2. Sàn chuyển đơn của shop sang `READY_TO_SHIP` và ghi sự kiện `OrderReadyForShipment.v1`.
3. MDucDelivery nhận sự kiện, tạo một vận đơn ở trạng thái **Chờ lấy hàng** và hiển thị cách bàn giao mà shop đã chọn trên WebMduc247.

## Quy tắc

- Tự động tạo một vận đơn cho mỗi `shopOrderId`. Nếu shop đóng nhiều kiện đi cùng lượt, các kiện dùng chung vận đơn. Một lượt mua từ hai shop có hai vận đơn độc lập.
- Khi sự kiện được gửi lại, app giữ nguyên vận đơn đã tạo và trạng thái hiện tại của nó.
- Khi shop rút lại **Sẵn sàng giao** trên WebMduc247, app đưa đơn ra khỏi danh sách chờ bàn giao và giữ lịch sử. Nếu shop báo sẵn sàng trở lại, app đưa cùng đơn vào danh sách chờ bàn giao và dùng lựa chọn bàn giao mới nhất.
- Sự kiện hiện có cung cấp mã đơn của shop, mã nhóm đơn, mã shop, trạng thái và phiên bản đơn. Trước khi triển khai tích hợp, cần xác định nguồn thông tin bàn giao. Nhận trực tiếp dùng địa chỉ và số điện thoại của shop. Người bán tự mang kiện dùng địa chỉ điểm tiếp nhận cố định của đơn vị vận chuyển theo thành phố. Địa chỉ giao cho khách lấy từ thông tin đơn hàng.

## Tiêu chí nghiệm thu

- Đơn vừa được shop xác nhận sẵn sàng xuất hiện trong danh sách **Chờ lấy hàng** của app.
- Nhận lại cùng sự kiện sau khi kiện hàng đã được bàn giao vẫn chỉ có một vận đơn và vận đơn vẫn hiển thị **Đơn vị vận chuyển đã nhận hàng**.
- Hai `shopOrderId` thuộc cùng một nhóm đơn tạo hai vận đơn độc lập.
- Đơn rút về **Đang chuẩn bị** rời danh sách chờ bàn giao. Khi shop báo sẵn sàng lại, danh sách có đúng một vận đơn của đơn đó.
