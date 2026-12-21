# Ghi nhận giao không thành công

**Trạng thái duyệt:** Chờ quyết định có đưa vào bản đầu.

Yêu cầu FR-06 · Quyết định DEC-05 · Nghiệm thu UAT-08 nếu được duyệt.

## Luồng đề xuất nếu chọn triển khai

1. Trên vận đơn đang **Đang giao**, nhân viên bấm **Giao không thành công** và ghi lý do.
2. App lưu thời điểm, người thực hiện và lý do cho lần giao này. Vận đơn tiếp tục ở **Đang giao** và vẫn có thể được giao lại.
3. Sàn giữ trạng thái `SHIPPING`. Hợp đồng giao hàng hiện tại của sàn tiếp nhận sự kiện lấy hàng và giao thành công.

## Tiêu chí nghiệm thu nếu triển khai

- Mỗi lần giao thất bại có lý do trong chi tiết vận đơn.
- Nhân viên có thể xác nhận **Đã giao hàng** sau một lần giao thất bại mà vẫn xem được lịch sử các lần trước.

## Cần duyệt

- Đưa thao tác ghi lý do và giao lại vào bản đầu, hay duyệt sau khi đã chốt luồng giao thành công?
