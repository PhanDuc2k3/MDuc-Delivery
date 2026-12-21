# Tổng quan và phạm vi dự án

**Phiên bản:** 0.1 · Dự thảo để duyệt.

## Bối cảnh và mục tiêu

WebMduc247 đã có bước shop xác nhận đơn sẵn sàng giao và API nhận sự kiện vận chuyển. MDucDelivery cung cấp màn hình thao tác cho nhân viên vận chuyển để người mua có thể theo dõi hai mốc thực tế trên sàn là đã nhận kiện từ shop và đã giao cho khách.

## Tác nhân và trách nhiệm

| Tác nhân | Trách nhiệm trong luồng |
| --- | --- |
| Nhân viên shop | Đóng gói và xác nhận **Sẵn sàng giao** trên WebMduc247. |
| Nhân viên vận chuyển | Tra cứu đơn được phép xử lý, xác nhận lấy hàng và xác nhận giao thành công trong MDucDelivery. |
| Người mua | Xem tiến độ và thực hiện các thao tác sau giao hàng trên WebMduc247. |
| Người vận hành | Kiểm tra các vận đơn gặp lỗi đồng bộ. Cách cấp quyền và người phụ trách cần chốt. |
| WebMduc247 | Quản lý đơn bán, cung cấp dữ liệu cần giao và tiếp nhận trạng thái vận chuyển. |

## Phạm vi đề xuất

| Nhóm | Phạm vi |
| --- | --- |
| Luồng MVP | Tiếp nhận đơn, xem danh sách và chi tiết, xác nhận lấy hàng, xác nhận giao hàng, đồng bộ về WebMduc247. |
| Điểm cần quyết định trước khi chốt MVP | Tiếp nhận tự động hay có thao tác xác nhận, danh sách chung hay phân công, bằng chứng bàn giao, ghi nhận giao thất bại, loại đơn phù hợp cho lần chạy thử. |
| Phạm vi mở rộng sau MVP | Kho trung chuyển, tuyến liên tỉnh, GPS trực tiếp, tính phí vận chuyển, điều phối tự động, hoàn hàng và thu hộ/đối soát COD. |

COD là phụ thuộc nghiệp vụ nếu sàn gửi đơn có tiền phải thu. Đề xuất chạy thử bằng đơn đã thanh toán. Nếu muốn đưa đơn COD vào MVP, cần chốt số tiền phải thu, ai thu và cách cập nhật trạng thái thanh toán trước khi mở luồng này.

## Điều kiện hoàn thành MVP

- Một đơn thử nghiệm đi trọn luồng từ **Sẵn sàng giao** trên sàn tới **Đã giao** trên cả hai hệ thống.
- Nhân viên xử lý được vận đơn trên giao diện với thông tin lấy và giao đủ dùng, theo quyền đã thống nhất.
- Gửi lại sự kiện hoặc thao tác lặp giữ nguyên một vận đơn và một lần chuyển trạng thái hợp lệ.
- Hai hệ thống đồng bộ lại được sau gián đoạn tạm thời. Lỗi nghiệp vụ có thông tin để người vận hành xử lý.
- Các ca UAT bắt buộc được duyệt và chạy đạt trên môi trường thử nghiệm.

Chi tiết yêu cầu và nghiệm thu nằm trong [SRS](../chua-xong/08-dac-ta-yeu-cau.md) và [kế hoạch triển khai](../chua-xong/11-ke-hoach-va-nghiem-thu.md).
