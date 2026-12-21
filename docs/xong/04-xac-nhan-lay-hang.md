# Xác nhận đơn vị vận chuyển đã nhận hàng

**Trạng thái duyệt:** Đã chốt.

Yêu cầu FR-03 · Quyết định DEC-04 · Nghiệm thu UAT-01, UAT-04.

## Luồng đã chốt

1. Nhân viên vận chuyển nhận kiện trực tiếp tại shop, hoặc nhân viên tại điểm tiếp nhận cố định của thành phố nhận kiện do người bán mang đến. Người nhận mở vận đơn đang **Chờ lấy hàng**.
2. Nhân viên xác nhận đã nhận kiện. App ghi thời điểm, người thực hiện và hiển thị **Đơn vị vận chuyển đã nhận hàng**.
3. App gửi `ShipmentAccepted.v1` kèm `shopOrderId` và mã vận đơn (`shipmentRef`) để WebMduc247 chuyển đơn sang `SHIPPING`.

## Tiêu chí nghiệm thu

- Với cả hai cách bàn giao, vận đơn ở **Chờ lấy hàng** hiển thị **Đơn vị vận chuyển đã nhận hàng** sau xác nhận hợp lệ.
- Bấm lại hoặc gửi lại cùng thao tác giữ nguyên một lần xác nhận lấy hàng.
- Khi sàn nhận cập nhật thành công, mã trạng thái đơn là `SHIPPING` và dữ liệu đơn hàng có mã vận đơn. Nhãn theo nghiệp vụ đã chốt là **Đơn vị vận chuyển đã nhận hàng**.

Một lần bấm xác nhận sau khi đã nhận kiện là đủ. App lưu người và giờ xác nhận. Nhãn **Đơn vị vận chuyển đã nhận hàng** hiển thị trên app và sàn.
