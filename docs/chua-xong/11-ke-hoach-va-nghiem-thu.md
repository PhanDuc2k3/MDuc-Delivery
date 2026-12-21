# Kế hoạch triển khai và nghiệm thu

**Phiên bản:** 0.1 · Thứ tự đề xuất. Thời lượng phụ thuộc các quyết định nghiệp vụ và môi trường thử nghiệm.

## Các mốc triển khai

| Mốc | Công việc | Điều kiện hoàn thành |
| --- | --- | --- |
| 1. Chốt nghiệp vụ | Duyệt từng tài liệu chức năng, chính sách quyền, đơn thử nghiệm và phạm vi giao thất bại. | Yêu cầu MVP, quyết định ảnh hưởng đến luồng chính và tiêu chí nghiệm thu được thống nhất. |
| 2. Xác minh tích hợp và chốt thiết kế | Đối chiếu payload, điểm lấy/giao, thông tin thanh toán, đường dẫn API và nơi nhận webhook hiện có. Chốt stack. | Chạy thử được trao đổi với hệ thống thử nghiệm và xác định nguồn cho từng trường dữ liệu bắt buộc. |
| 3. Hoàn thành luồng nội bộ | Dựng backend, cơ sở dữ liệu, quyền nhân viên, danh sách đơn và hai thao tác lấy/giao hàng. | Luồng chuẩn chạy qua giao diện, quyền và quy tắc chuyển trạng thái được kiểm thử. |
| 4. Hoàn thành đồng bộ | Nhận đơn từ sàn, gửi sự kiện đúng thứ tự, xử lý gửi lại và hiển thị lỗi theo phạm vi đã duyệt. | Hai hệ thống chạy đồng bộ toàn trình và vượt qua bài kiểm thử gián đoạn. |
| 5. Nghiệm thu MVP | Chạy UAT với dữ liệu thử, xử lý lỗi cản trở nghiệp vụ và triển khai môi trường demo. | Các ca bắt buộc đạt và người duyệt xác nhận phạm vi bàn giao. |

## Kịch bản UAT

Trước khi chạy, chọn một thành phố và cấu hình một điểm tiếp nhận, địa chỉ shop và địa chỉ giao cho cả hai cách bàn giao. Chuẩn bị hai đơn đã thanh toán, tài khoản nội bộ theo vai trò và một thiết bị Android cài app. Môi trường WebMduc247 dùng để tích hợp và địa chỉ demo cụ thể vẫn chờ xác định.

| Mã | Kịch bản | Kết quả mong đợi |
| --- | --- | --- |
| UAT-01 | Chạy luồng giao thành công hai lần. Một đơn lấy tại shop và một đơn do shop mang đến điểm tiếp nhận. | App chỉ đúng điểm bàn giao. App và sàn thể hiện đúng các mốc. Lịch sử lưu người và thời điểm nhận/giao. |
| UAT-02 | Gửi lại sự kiện sẵn sàng cho một đơn đã tiến trạng thái. Thử thêm hai đơn của hai shop trong cùng nhóm. | Mỗi đơn của shop có đúng một vận đơn. Vận đơn đã xử lý giữ nguyên tiến độ. |
| UAT-03 | Cài app trên điện thoại, mở danh sách, lọc đơn và mở chi tiết. | Nhân viên thấy đúng nhóm trạng thái, điểm lấy và điểm giao cần thiết. |
| UAT-04 | Thử giao trước lấy. Sau đó gửi đồng thời hai lệnh lấy cho cùng vận đơn đủ điều kiện. | Lệnh sai thứ tự bị từ chối. Một lần lấy được ghi và chỉ phát sinh một sự kiện lấy. |
| UAT-05 | Sàn tạm mất kết nối từ lúc lấy cho tới sau khi giao. Thử thêm trường hợp sàn xử lý sự kiện nhưng phản hồi bị mất. | App giữ tiến độ thực tế. Khi kết nối phục hồi, sàn nhận đúng thứ tự và không phát sinh lần chuyển trạng thái trùng. |
| UAT-06 | Sàn từ chối cập nhật, ví dụ mã vận đơn không khớp. | Người có quyền thấy trạng thái lỗi và lý do. Sự kiện sau của cùng vận đơn chờ xử lý xung đột. |
| UAT-07 | Truy cập khi chưa đăng nhập. Thử đọc hoặc sửa đơn bằng tài khoản ngoài quyền theo mô hình đã duyệt. | Yêu cầu bị từ chối. Dữ liệu và trạng thái đơn giữ nguyên. |
| UAT-08 | Ghi lần giao thất bại, sau đó giao lại thành công. | Lý do lần thất bại còn trong lịch sử và lần giao thành công được đồng bộ theo luồng chuẩn. |
| UAT-09 | Shop báo sẵn sàng nhầm, rút về chuẩn bị rồi báo sẵn sàng lần nữa. Thử rút sau khi đã nhận kiện, thử hai thao tác chạy đồng thời và thử gửi trễ xác nhận nhận kiện thuộc lần báo sẵn sàng cũ. | App rút đơn chờ bàn giao, đưa đúng một vận đơn trở lại khi shop báo sẵn sàng. Sàn từ chối rút sau khi đã xác nhận nhận kiện. Hai thao tác đồng thời chỉ có một chuyển đổi hợp lệ trên sàn. Xác nhận cũ không làm chuyển trạng thái của lần báo sẵn sàng mới. |

Khi nghiệm thu, lưu mã ca, kết quả thực tế, tình trạng đạt hoặc cần sửa và bằng chứng trên cả hai hệ thống nếu ca có tích hợp. Đối chiếu ca kiểm thử với [đặc tả yêu cầu](../xong/08-dac-ta-yeu-cau.md).
