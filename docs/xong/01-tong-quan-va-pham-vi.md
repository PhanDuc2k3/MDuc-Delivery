# Tổng quan và phạm vi dự án

**Phiên bản:** 0.1 · Phạm vi MVP đã chốt.

## Bối cảnh và mục tiêu

WebMduc247 đã có bước shop xác nhận đơn sẵn sàng giao và API nhận sự kiện vận chuyển. MDucDelivery là app nội bộ của đơn vị vận chuyển và nhân viên vận chuyển. Người bán và người mua thao tác trên WebMduc247. Người mua theo dõi trên sàn hai mốc thực tế là đơn vị vận chuyển đã nhận kiện và đã giao cho khách.

## Tác nhân và trách nhiệm

| Tác nhân | Trách nhiệm trong luồng |
| --- | --- |
| Nhân viên shop | Đóng gói và xác nhận **Sẵn sàng giao** trên WebMduc247. |
| Nhân viên vận chuyển | Tra cứu đơn được phép xử lý, xác nhận lấy hàng và xác nhận giao thành công trong MDucDelivery. |
| Người mua | Xem tiến độ và thực hiện các thao tác sau giao hàng trên WebMduc247. |
| Người quản lý vận chuyển | Theo dõi và xử lý vận đơn có lỗi đồng bộ cần can thiệp. |
| WebMduc247 | Quản lý đơn bán, cung cấp dữ liệu cần giao và tiếp nhận trạng thái vận chuyển. |

## Chuẩn bị và bàn giao hàng

- Người bán bấm **Sẵn sàng giao** sau khi đã đóng gói xong và kiện hàng có thể bàn giao. Mỗi shop có một địa chỉ và một số điện thoại riêng.
- Người bán chọn cách bàn giao trên WebMduc247 trước khi bấm **Sẵn sàng giao**. Người bán có thể mang kiện đến điểm tiếp nhận cố định của đơn vị vận chuyển tại thành phố của mình, hoặc chọn để nhân viên vận chuyển đến địa chỉ shop nhận trực tiếp. MDucDelivery nhận lựa chọn từ WebMduc247 và hiển thị cho nhân viên vận chuyển.
- Khi đơn vị vận chuyển thực sự nhận kiện, mốc nghiệp vụ hiển thị là **Đơn vị vận chuyển đã nhận hàng**. Với hợp đồng WebMduc247 hiện tại, mốc này tương ứng với sự kiện `ShipmentAccepted.v1` và mã trạng thái `SHIPPING`. Vị trí cần cập nhật nhãn hiển thị sẽ được xác định khi duyệt tích hợp.
- Nếu bấm nhầm, người bán có thể chuyển đơn từ **Sẵn sàng giao** về **Đang chuẩn bị** trên WebMduc247 khi đơn vị vận chuyển chưa nhận kiện. MDucDelivery rút đơn khỏi danh sách chờ bàn giao. Khi người bán báo sẵn sàng lại, app tiếp nhận lại cùng đơn để tránh tạo vận đơn trùng.

## Phạm vi MVP

| Nhóm | Phạm vi |
| --- | --- |
| Luồng MVP | Tiếp nhận đơn, cập nhật khi shop rút lại trạng thái sẵn sàng, xem danh sách và chi tiết, xác nhận nhận hàng tại shop hoặc tại điểm tiếp nhận, xác nhận giao hàng, đồng bộ về WebMduc247. |
| Phạm vi chạy thử đã duyệt | Một thành phố, hai cách bàn giao, đơn đã thanh toán. Đơn vào app tự động, danh sách theo địa bàn và quyền, xác nhận bằng thao tác bấm, hỗ trợ ghi nhận giao thất bại và giao lại. |
| Phạm vi mở rộng đề xuất | Kho trung chuyển, tuyến liên tỉnh, GPS trực tiếp, tính phí vận chuyển, điều phối tự động, hoàn hàng và đối soát COD. |

Thành phố và địa chỉ điểm tiếp nhận cụ thể được chọn khi chuẩn bị dữ liệu chạy thử. Lần chạy thử dùng đơn đã thanh toán. Triển khai COD sau cần xác định số tiền phải thu, người thu và cách cập nhật thanh toán.

## Điều kiện hoàn thành MVP

- Mỗi cách bàn giao có một đơn thử nghiệm đi trọn luồng từ **Sẵn sàng giao** trên sàn tới **Đã giao** trên cả hai hệ thống.
- Nhân viên xử lý được vận đơn trên giao diện với thông tin lấy và giao đủ dùng, theo quyền đã thống nhất.
- Gửi lại sự kiện hoặc thao tác lặp giữ nguyên một vận đơn và một lần chuyển trạng thái hợp lệ.
- Hai hệ thống đồng bộ lại được sau gián đoạn tạm thời. Lỗi nghiệp vụ có thông tin để người vận hành xử lý.
- Các ca UAT bắt buộc được duyệt và chạy đạt trên môi trường thử nghiệm.

Chi tiết yêu cầu và nghiệm thu nằm trong [SRS](../xong/08-dac-ta-yeu-cau.md) và [kế hoạch triển khai](../chua-xong/11-ke-hoach-va-nghiem-thu.md).
