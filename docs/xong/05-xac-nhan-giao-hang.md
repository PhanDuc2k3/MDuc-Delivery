# Xác nhận đã giao hàng cho khách

**Trạng thái duyệt:** Đã chốt.

Yêu cầu FR-04 · Quyết định DEC-04 · Nghiệm thu UAT-01, UAT-04.

## Luồng đã chốt

1. Sau khi giao kiện cho khách, nhân viên mở vận đơn ở trạng thái **Đơn vị vận chuyển đã nhận hàng** và bấm **Đã giao hàng**.
2. App ghi thời điểm, người thực hiện và chuyển vận đơn sang **Đã giao**.
3. App gửi `ShipmentDelivered.v1` để WebMduc247 chuyển đơn sang `DELIVERED`. Thao tác xác nhận đã nhận hàng của người mua trên sàn là bước tiếp theo trong vòng đời đơn hàng của WebMduc247.

## Tiêu chí nghiệm thu

- Chỉ vận đơn đã được xác nhận lấy hàng mới có thể chuyển sang **Đã giao**.
- Bấm lại hoặc gửi lại cùng thao tác giữ nguyên một lần xác nhận giao hàng.
- Khi sàn nhận cập nhật thành công, khách thấy đơn đã được giao.

Một lần bấm xác nhận sau khi giao kiện là đủ. Hai mốc vận chuyển của bản đầu là **Đơn vị vận chuyển đã nhận hàng** và **Đã giao**.
