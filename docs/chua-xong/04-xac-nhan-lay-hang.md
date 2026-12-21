# Xác nhận đã lấy hàng tại shop

**Trạng thái duyệt:** Chờ duyệt.

Yêu cầu FR-03 · Quyết định DEC-04 · Nghiệm thu UAT-01, UAT-04.

## Luồng đề xuất

1. Nhân viên nhận kiện hàng thực tế từ shop và mở vận đơn đang **Chờ lấy hàng**.
2. Nhân viên bấm **Đã lấy hàng**. App ghi thời điểm, người thực hiện và chuyển vận đơn sang **Đang giao**.
3. App gửi `ShipmentAccepted.v1` kèm `shopOrderId` và mã vận đơn (`shipmentRef`) để WebMduc247 chuyển đơn sang `SHIPPING`.

## Tiêu chí nghiệm thu

- Vận đơn ở **Chờ lấy hàng** chuyển sang **Đang giao** sau xác nhận hợp lệ.
- Bấm lại hoặc gửi lại cùng thao tác giữ nguyên một lần xác nhận lấy hàng.
- Khi sàn nhận cập nhật thành công, đơn hiển thị **Đang giao** và có mã vận đơn trên dữ liệu đơn hàng.

## Cần duyệt

- Một lần bấm xác nhận sau khi nhận kiện có đủ cho bản đầu không, hay cần thêm mã bàn giao hoặc ảnh kiện hàng?
