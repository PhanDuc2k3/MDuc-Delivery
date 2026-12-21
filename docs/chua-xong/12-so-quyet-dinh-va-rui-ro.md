# Sổ quyết định và rủi ro

## Quyết định đã thống nhất

| Mã | Quyết định | Căn cứ |
| --- | --- | --- |
| DEC-01 | MDucDelivery phục vụ giao hàng cơ bản từ bàn giao cho đơn vị vận chuyển đến giao cho khách. Nhân viên cập nhật các mốc đó trong app. | Mục tiêu người dùng đã xác nhận. |

## Quyết định chờ duyệt

| Mã | Vấn đề | Đề xuất để thảo luận | Ảnh hưởng |
| --- | --- | --- | --- |
| DEC-02 | Mốc tạo vận đơn và số vận đơn trên mỗi đơn shop | Tạo tự động khi shop sẵn sàng, một `shopOrderId` một vận đơn. | FR-01, UAT-02, mô hình dữ liệu. |
| DEC-03 | Quyền xem và xử lý đơn, nguồn tài khoản | Chốt danh sách chung hay phân công theo nhân viên, sau đó chọn nguồn tài khoản. | FR-02, FR-07, màn hình và dữ liệu. |
| DEC-04 | Bằng chứng lấy và giao | Một lần bấm xác nhận cho mỗi mốc, ghi người thực hiện và thời điểm. | FR-03, FR-04, dữ liệu lịch sử. |
| DEC-05 | Giao không thành công | Duyệt riêng sau luồng chính. Nếu đưa vào MVP, lưu lý do và cho phép giao lại. | FR-06, UAT-08. |
| DEC-06 | Phạm vi đơn chạy thử và COD | Dùng đơn đã thanh toán trong demo đầu. Xác minh nguồn dữ liệu để kiểm tra điều kiện nhận đơn. | Phạm vi MVP, tích hợp và dữ liệu thử. |
| DEC-07 | Công nghệ và hình thức giao diện | Spring Boot, PostgreSQL, web responsive. Chốt phiên bản và môi trường sau khi duyệt hướng kỹ thuật. | Kiến trúc, kế hoạch triển khai. |
| DEC-08 | Theo dõi đồng bộ | Hiển thị tình trạng trong chi tiết đơn theo quyền và chọn người xử lý lỗi. | FR-05, UAT-06, trách nhiệm vận hành. |

Khi chốt một mục, ghi quyết định được duyệt, ngày duyệt và cập nhật tài liệu bị ảnh hưởng. Điều chỉnh tiêu chí nghiệm thu nếu quyết định thay đổi hành vi cần kiểm chứng.

## Rủi ro và phụ thuộc cần xác minh

| Mã | Vấn đề | Tác động | Việc cần làm trước triển khai |
| --- | --- | --- | --- |
| R-01 | Sự kiện sẵn sàng giao mới có mã tham chiếu, thiếu dữ liệu lấy/giao và phương thức thanh toán. | Nhân viên có thể thiếu thông tin đi giao hoặc tiếp nhận sai loại đơn. | Xác minh nguồn dữ liệu, quyền truy xuất và hợp đồng giao nhận dữ liệu. |
| R-02 | Chưa xác minh cấu hình webhook trên hệ thống đang chạy. | Tích hợp mới có thể ảnh hưởng luồng nhận sự kiện hiện tại. | Xác minh bộ nhận hiện hữu và chạy thử bằng cấu hình thử nghiệm. |
| R-03 | Sàn và app cập nhật qua mạng, có thể mất kết nối hoặc nhận sự kiện lặp. | Tiến độ có thể lệch tạm thời hoặc cập nhật sai thứ tự. | Duyệt và kiểm thử xử lý gửi lại, chống trùng và thứ tự cập nhật. |
