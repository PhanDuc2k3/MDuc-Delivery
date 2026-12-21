# Xem danh sách và chi tiết đơn giao

**Trạng thái duyệt:** Chờ duyệt.

Yêu cầu FR-02, FR-07 · Quyết định DEC-03 · Nghiệm thu UAT-03, UAT-07.

## Luồng đề xuất

1. Nhân viên mở danh sách đơn giao và lọc theo **Chờ lấy hàng**, **Đang giao** hoặc **Đã giao**.
2. Nhân viên mở chi tiết để xem mã vận đơn, mã đơn của shop, thông tin lấy hàng, thông tin giao hàng và trạng thái hiện tại.
3. App hiển thị thao tác phù hợp với trạng thái của vận đơn. **Đã lấy hàng** hiển thị khi đơn chờ lấy. **Đã giao hàng** hiển thị khi đơn đang giao.

## Tiêu chí nghiệm thu

- Nhân viên tìm được đơn đang cần xử lý và thấy địa chỉ thực hiện công việc tiếp theo.
- Sau khi xác nhận lấy hoặc giao hàng, vận đơn xuất hiện trong đúng nhóm trạng thái và chi tiết đơn phản ánh lần cập nhật gần nhất.
- Thông tin liên hệ chỉ hiển thị cho nhân viên được phép xem đơn theo quy tắc phân công đã duyệt.

## Cần duyệt

- Bản đầu dùng danh sách chung cho nhân viên vận chuyển hay mỗi nhân viên chỉ thấy đơn được phân công? Phương án phân công sẽ cần thêm người có quyền giao việc và thao tác phân công.
