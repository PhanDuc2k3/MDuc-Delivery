# Tiếp nhận đơn chờ lấy hàng

**Trạng thái duyệt:** Chờ duyệt.

Yêu cầu FR-01 · Quyết định DEC-02 · Nghiệm thu UAT-01, UAT-02.

## Luồng đề xuất

1. Shop đóng gói và bấm **Sẵn sàng giao** trên WebMduc247.
2. Sàn chuyển đơn của shop sang `READY_TO_SHIP` và ghi sự kiện `OrderReadyForShipment.v1`.
3. MDucDelivery nhận sự kiện, tạo một vận đơn ở trạng thái **Chờ lấy hàng** và đưa vào danh sách công việc.

## Quy tắc

- Đề xuất tạo một vận đơn cho mỗi `shopOrderId`. Nếu một lượt mua gồm đơn từ hai shop, mỗi shop có thể đóng gói và bàn giao vào thời điểm riêng.
- Khi sự kiện được gửi lại, app giữ nguyên vận đơn đã tạo và trạng thái hiện tại của nó.
- Sự kiện hiện có cung cấp mã đơn của shop, mã nhóm đơn, mã shop, trạng thái và phiên bản đơn. Trước khi triển khai tích hợp, cần xác định cách lấy địa chỉ lấy hàng, địa chỉ giao và thông tin liên hệ cần thiết cho nhân viên.

## Tiêu chí nghiệm thu

- Đơn vừa được shop xác nhận sẵn sàng xuất hiện trong danh sách **Chờ lấy hàng** của app.
- Nhận lại cùng sự kiện sau khi kiện hàng đã được lấy vẫn chỉ có một vận đơn và vận đơn vẫn hiển thị trạng thái **Đang giao**.
- Hai `shopOrderId` thuộc cùng một nhóm đơn tạo hai vận đơn độc lập.

## Cần duyệt

- Tự động đưa đơn vào danh sách chờ lấy ngay khi shop bấm **Sẵn sàng giao**, hay yêu cầu nhân viên vận chuyển bấm tiếp nhận trước?
- Bản đầu có dùng quy tắc một đơn của shop tương ứng một vận đơn, kể cả khi shop đóng thành nhiều kiện giao cùng lượt?
