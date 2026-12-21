# Đặc tả yêu cầu phần mềm

**Phiên bản:** 0.1 · Đặc tả MVP tổng hợp từ phạm vi và sáu tài liệu nghiệp vụ đã chốt.

## Yêu cầu chức năng

| Mã | Yêu cầu và kết quả mong đợi | Ưu tiên | Chi tiết | Nghiệm thu |
| --- | --- | --- | --- | --- |
| FR-01 | Tự động tiếp nhận đơn sẵn sàng giao, tạo một vận đơn cho `shopOrderId` và nhận hình thức bàn giao do shop chọn trên WebMduc247. | MVP | [Tiếp nhận đơn](../xong/02-tiep-nhan-don.md) | UAT-01, UAT-02 |
| FR-02 | Nhân viên xem và lọc danh sách chung theo địa bàn và quyền. Chi tiết hiển thị mã đơn, cách bàn giao, thông tin lấy/giao và trạng thái. | MVP | [Xem đơn giao](../xong/03-xem-don-giao.md) | UAT-03, UAT-07 |
| FR-03 | Ghi nhận đơn vị vận chuyển đã nhận kiện tại shop hoặc điểm tiếp nhận, kèm người thực hiện và thời điểm. | MVP | [Xác nhận nhận hàng](../xong/04-xac-nhan-lay-hang.md) | UAT-01, UAT-04 |
| FR-04 | Ghi nhận giao thành công sau khi đã lấy hàng, kèm người thực hiện và thời điểm. | MVP | [Xác nhận giao hàng](../xong/05-xac-nhan-giao-hang.md) | UAT-01, UAT-04 |
| FR-05 | Gửi trạng thái về sàn đúng thứ tự; lưu cập nhật cần gửi lại và hiển thị lỗi cần xử lý. | MVP | [Đồng bộ](../xong/06-dong-bo-trang-thai.md) | UAT-05, UAT-06 |
| FR-06 | Ghi lý do và lịch sử giao không thành công, cho phép ghi nhận lần giao tiếp theo. | MVP | [Giao không thành công](../xong/07-giao-khong-thanh-cong.md) | UAT-08 |
| FR-07 | Xác thực bằng tài khoản nội bộ, kiểm tra quyền trên từng đơn và thao tác. Nhân viên điểm tiếp nhận xác nhận kiện do shop mang tới. Nhân viên giao hàng xác nhận kiện lấy tại shop và giao cho khách. | MVP | [Xem đơn giao](../xong/03-xem-don-giao.md), [kiến trúc](../xong/09-kien-truc-va-cong-nghe.md) | UAT-07 |
| FR-08 | Shop có thể đưa đơn từ `READY_TO_SHIP` về `PREPARING` khi kiện chưa được nhận. App cập nhật danh sách chờ bàn giao và tiếp nhận lại cùng đơn khi shop báo sẵn sàng. | MVP | [Tiếp nhận đơn](../xong/02-tiep-nhan-don.md), [đồng bộ](../xong/06-dong-bo-trang-thai.md) | UAT-09 |

## Quy tắc nghiệp vụ

| Mã | Quy tắc |
| --- | --- |
| BR-01 | Một `shopOrderId` tương ứng một vận đơn trong MVP. `groupId` dùng để tham chiếu nhóm mua hàng gồm nhiều shop. |
| BR-02 | Chỉ xác nhận nhận kiện khi vận đơn chờ bàn giao, và chỉ xác nhận giao sau khi đơn vị vận chuyển đã nhận kiện. Hai nhân viên thao tác đồng thời chỉ tạo một lần chuyển trạng thái. |
| BR-03 | Trạng thái vận đơn và tình trạng gửi cập nhật về sàn được lưu riêng. Lỗi mạng giữ vận đơn ở trạng thái nghiệp vụ đã ghi nhận. |
| BR-04 | Khi đã ghi nhận lấy hàng, mã vận đơn dùng gửi về sàn giữ ổn định qua các lần gửi lại. |
| BR-05 | Mỗi lần giao thất bại cần lý do và được ghi vào lịch sử. Sàn giữ `SHIPPING` trong lúc chờ giao lại. |

## Yêu cầu phi chức năng

| Mã | Yêu cầu | Cách kiểm chứng |
| --- | --- | --- |
| NFR-01 | Ghi trạng thái, lịch sử và sự kiện cần gửi trong cùng giao dịch dữ liệu. | Chủ động làm lỗi giữa chừng và kiểm tra dữ liệu không bị ghi dở. |
| NFR-02 | Trao đổi giữa hai hệ thống qua HTTPS khi triển khai. Khóa tích hợp được cấp qua cấu hình môi trường. | Kiểm tra cấu hình thử nghiệm, từ chối yêu cầu thiếu thông tin xác thực. |
| NFR-03 | Giới hạn dữ liệu người nhận theo quyền xử lý đơn. Log vận hành chỉ dùng mã tham chiếu và mã lỗi khi có thể. | Thử truy cập bằng tài khoản thiếu quyền và kiểm tra log khi xử lý lỗi. |
| NFR-04 | Tra cứu được lịch sử theo mã vận đơn, thời điểm, người thao tác và kết quả gửi sang sàn. | Đối chiếu lịch sử với UAT-01 và UAT-06. |
| NFR-05 | Nhân viên thao tác tại điểm lấy và điểm giao qua app di động. Bản chạy thử đầu dùng Android. | Cài app và chạy luồng nghiệp vụ trên điện thoại Android ở môi trường thử nghiệm. |

Các chỉ tiêu vận hành phụ thuộc quy mô và môi trường triển khai. Phần chuẩn bị chạy thử được theo dõi trong [kế hoạch triển khai](../chua-xong/11-ke-hoach-va-nghiem-thu.md). Mọi thay đổi phạm vi được ghi trong [sổ quyết định](../chua-xong/12-so-quyet-dinh-va-rui-ro.md).
