# Sổ quyết định và rủi ro

## Quyết định đã thống nhất

| Mã | Quyết định | Căn cứ |
| --- | --- | --- |
| DEC-01 | MDucDelivery phục vụ giao hàng cơ bản từ bàn giao cho đơn vị vận chuyển đến giao cho khách. Nhân viên cập nhật các mốc đó trong app. | Mục tiêu người dùng đã xác nhận. |
| DEC-09 | Người bán bấm **Sẵn sàng giao** sau khi đóng gói. Mỗi shop có một địa chỉ và một số điện thoại. Người bán có thể mang kiện đến điểm tiếp nhận cố định theo thành phố hoặc bàn giao trực tiếp cho nhân viên đến shop. Sau khi kiện được nhận thực tế, mốc hiển thị là **Đơn vị vận chuyển đã nhận hàng**. | Người dùng xác nhận khi duyệt bước 1 của file tổng quan. |
| DEC-10 | MDucDelivery dành cho đơn vị vận chuyển và nhân viên vận chuyển. Người bán chọn cách bàn giao trên WebMduc247 trước khi bấm **Sẵn sàng giao**. MDucDelivery nhận và hiển thị lựa chọn đó cho nhân viên. | Người dùng đồng ý khi duyệt ranh giới giữa hai hệ thống. |
| DEC-11 | Shop được chuyển từ **Sẵn sàng giao** về **Đang chuẩn bị** trên WebMduc247 trước khi đơn vị vận chuyển nhận kiện. App cập nhật danh sách chờ bàn giao. | Người dùng xác nhận cần sửa thao tác bấm nhầm. |
| DEC-02 | App tự tiếp nhận khi shop báo sẵn sàng. Một đơn của shop có một vận đơn cho các kiện đi cùng lượt. | Đã duyệt cùng nhóm câu hỏi MVP. |
| DEC-03 | Dùng tài khoản nội bộ và danh sách chung theo địa bàn, quyền. Nhân viên điểm tiếp nhận xác nhận kiện shop mang tới, nhân viên giao hàng xác nhận nhận tại shop và giao khách. | Đã duyệt cùng nhóm câu hỏi MVP. |
| DEC-04 | Bấm xác nhận ở mỗi mốc, lưu người và giờ. App và sàn hiển thị **Đơn vị vận chuyển đã nhận hàng**, sau đó **Đã giao**. | Đã duyệt cùng nhóm câu hỏi MVP. |
| DEC-05 | Bản đầu ghi lý do mỗi lần giao thất bại và cho giao lại. | Đã duyệt cùng nhóm câu hỏi MVP. |
| DEC-06 | Chạy thử trong một thành phố với cả hai cách bàn giao và đơn đã thanh toán. | Đã duyệt cùng nhóm câu hỏi MVP. Địa điểm cụ thể chờ chọn. |
| DEC-08 | Nhân viên thấy **Chờ đồng bộ** trong chi tiết đơn, người quản lý xử lý các lỗi cần can thiệp. | Đã duyệt cùng nhóm câu hỏi MVP. |
| DEC-07 | App di động dùng React Native, Expo và TypeScript, chạy thử Android trước. Backend dùng Java và PostgreSQL. App gọi API, còn backend xử lý nghiệp vụ, truy cập dữ liệu và đồng bộ với WebMduc247. | Người dùng chốt sau khi duyệt cách phân chia frontend và backend. |

## Quyết định chờ duyệt

| Mã | Vấn đề | Đề xuất để thảo luận | Ảnh hưởng |
| --- | --- | --- | --- |
| DEC-12 | Thiết kế kỹ thuật chi tiết | Đề xuất Spring Boot và Maven cho backend. Cần chốt phiên bản công nghệ, mô hình dữ liệu và cấu hình tài khoản nội bộ. | Kiến trúc, đặc tả tích hợp và kế hoạch triển khai. |

Khi chốt một mục, ghi quyết định được duyệt, ngày duyệt và cập nhật tài liệu bị ảnh hưởng. Điều chỉnh tiêu chí nghiệm thu nếu quyết định thay đổi hành vi cần kiểm chứng.

## Câu hỏi còn lại sau lượt duyệt MVP

| Mục | Nội dung cần xác nhận cùng một lượt | Đề xuất |
| --- | --- | --- |
| Kiến trúc (09) | Framework backend, mô hình dữ liệu chi tiết và cách cấp tài khoản nội bộ. | App React Native + Expo + TypeScript, Android trước, và backend Java + PostgreSQL đã chốt. |
| Tích hợp và nghiệm thu (10–11) | Môi trường thử, thành phố và điểm tiếp nhận cụ thể, bên phụ trách thay đổi WebMduc247. | Chạy UAT cả hai cách bàn giao bằng dữ liệu thử. |

Ghi lựa chọn vào file liên quan khi chốt thiết kế hoặc chuẩn bị chạy thử.

## Rủi ro và phụ thuộc cần xác minh

| Mã | Vấn đề | Tác động | Việc cần làm trước triển khai |
| --- | --- | --- | --- |
| R-01 | Sự kiện sẵn sàng giao mới có mã tham chiếu, thiếu dữ liệu lấy/giao và phương thức thanh toán. | Nhân viên có thể thiếu thông tin đi giao hoặc tiếp nhận sai loại đơn. | Xác minh nguồn dữ liệu, quyền truy xuất và hợp đồng giao nhận dữ liệu. |
| R-02 | Chưa xác minh cấu hình webhook trên hệ thống đang chạy. | Tích hợp mới có thể ảnh hưởng luồng nhận sự kiện hiện tại. | Xác minh bộ nhận hiện hữu và chạy thử bằng cấu hình thử nghiệm. |
| R-03 | Sàn và app cập nhật qua mạng, có thể mất kết nối hoặc nhận sự kiện lặp. | Tiến độ có thể lệch tạm thời hoặc cập nhật sai thứ tự. | Duyệt và kiểm thử xử lý gửi lại, chống trùng và thứ tự cập nhật. |
