# Xem danh sách và chi tiết đơn giao

**Trạng thái duyệt:** Đã chốt.

Yêu cầu FR-02, FR-07 · Quyết định DEC-03 · Nghiệm thu UAT-03, UAT-07.

## Luồng đã chốt

1. Nhân viên mở danh sách đơn giao và lọc theo **Chờ lấy hàng**, **Đơn vị vận chuyển đã nhận hàng** hoặc **Đã giao**.
2. Nhân viên mở chi tiết để xem mã vận đơn, mã đơn của shop, thông tin lấy hàng, thông tin giao hàng và trạng thái hiện tại.
3. App hiển thị thao tác phù hợp với trạng thái của vận đơn. Thao tác xác nhận đã nhận kiện hiển thị khi đơn chờ bàn giao. **Đã giao hàng** hiển thị sau khi đơn vị vận chuyển đã nhận kiện.

## Tiêu chí nghiệm thu

- Nhân viên tìm được đơn đang cần xử lý và thấy địa chỉ thực hiện công việc tiếp theo.
- Sau khi xác nhận lấy hoặc giao hàng, vận đơn xuất hiện trong đúng nhóm trạng thái và chi tiết đơn phản ánh lần cập nhật gần nhất.
- Nhân viên đăng nhập bằng tài khoản nội bộ và xem danh sách chung theo địa bàn và quyền. Chi tiết hiển thị mã đơn, cách bàn giao, địa chỉ và liên hệ cần cho công việc.

## Quyền thao tác

- Nhân viên điểm tiếp nhận xác nhận kiện do shop mang tới. Nhân viên giao hàng xác nhận kiện lấy tại shop và xác nhận giao cho khách.
