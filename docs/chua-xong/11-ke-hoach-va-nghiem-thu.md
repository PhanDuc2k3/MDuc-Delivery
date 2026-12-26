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

## Kết quả kiểm thử M6

Ngày 26/12/2026, `mvn -f backend/pom.xml verify` chạy 5 ca JUnit với PostgreSQL 16 qua Testcontainers. Cả 5 ca đạt. Demo Compose dùng PostgreSQL 16.16 và API tại `127.0.0.1:18080`. Cả hai vận đơn `DEMO-ORDER-001` và `DEMO-ORDER-002` kết thúc ở `DELIVERED` với `sync.status = SYNCED`. PostgreSQL lưu bốn sự kiện `SENT` và bốn biên nhận của sàn mock theo đúng thứ tự nhận rồi giao cho mỗi đơn.

| Mã | Kết quả trên backend và sàn mock | Trạng thái |
| --- | --- | --- |
| UAT-01 | Chạy toàn trình lấy tại shop và tại điểm tiếp nhận trên Compose. Cả hai có địa điểm bàn giao riêng, người thao tác, thời điểm, trạng thái giao và hai biên nhận đồng bộ. | Đạt qua API, chờ Android |
| UAT-02 | Hai shop cùng nhóm giữ hai vận đơn riêng. Gửi lại sự kiện sẵn sàng giữ nguyên ID và tiến độ. | Đạt qua API |
| UAT-03 | Lọc và phân trang `WAITING_PICKUP`, thấy đúng hai đơn trong `IN_TRANSIT` sau lấy, rồi `DELIVERED` sau giao. Chi tiết trả đúng điểm lấy và điểm giao. | Đạt qua API, chờ Android |
| UAT-04 | Giao trước lấy trả `409`. Hai lệnh lấy đồng thời và lệnh gửi lại chỉ tạo một lần lấy và một sự kiện. | Đạt qua API |
| UAT-05 | Backend giữ `DELIVERED` khi sàn offline. Sau phục hồi, sàn nhận đúng thứ tự với `eventId` gốc. Khi mất phản hồi, mỗi sự kiện được gửi hai lần và chỉ có một biên nhận. | Đạt qua API |
| UAT-06 | Sàn từ chối lần báo sẵn sàng cũ, mốc giao phía sau có số lần gửi bằng 0. Chỉ quản lý cùng địa bàn thấy lý do. Ca M5 cũng xác nhận sàn từ chối mã vận đơn sai. | Đạt qua API |
| UAT-07 | Thiếu phiên trả `401`. Sai vai trò hoặc địa bàn trả `403` và giữ nguyên vận đơn. Danh sách ngoài địa bàn rỗng. | Đạt qua API |
| UAT-08 | Ghi giao thất bại, giữ `IN_TRANSIT` và `SHIPPING`, rồi giao thành công. Lý do vẫn có trong lịch sử. | Đạt qua API |
| UAT-09 | Rút đơn làm đơn biến mất khỏi danh sách. Báo sẵn sàng lại giữ ID nhưng từ chối phiên bản cũ. Lệnh rút sau khi sàn đã nhận trả `409`. Ca cạnh tranh ở M5 và ca rút khi offline xác nhận chỉ một chuyển đổi hợp lệ tại sàn. | Đạt qua API |
| NFR-03 | Phiên đúng địa bàn xem được liên hệ trong chi tiết. Ngoài địa bàn bị chặn. Khi bật Debug và chủ động gây lỗi ghi dữ liệu, log backend vẫn có mã lỗi, không chứa tên người nhận, lý do giao thất bại, mật khẩu hoặc mã phiên dùng thử. | Đạt trên backend |

`npm run typecheck` và `npx expo export --platform android` đều đạt. ADB chưa nhận thiết bị tại thời điểm thử và bản Expo vẫn dùng dữ liệu xem thử. Kiểm tra kết nối loopback từ thiết bị và nghiệm thu thao tác Android được ghi nhận khi app nối API theo [hướng dẫn bàn giao](../APP_API_HANDOFF.md).

### Kiểm tra trên thiết bị Android ngày 27/12/2026

- Điện thoại Android 15 kết nối USB. `adb reverse tcp:8080 tcp:18080` nối cổng Android tới backend Compose. `GET /actuator/health` từ shell Android trả `UP`.
- HTTP từ shell Android đăng nhập ba vai trò, lọc và phân trang vận đơn, mở chi tiết và chạy cả hai cách bàn giao trên bộ đơn demo mới. `DEMO-ORDER-001` qua một lần giao thất bại rồi giao thành công. Cả hai đơn đạt `DELIVERED/SYNCED`. PostgreSQL có đủ bốn biên nhận mock theo thứ tự lấy rồi giao cho mỗi vận đơn.
- Kiểm tra `400` với lý do rỗng, `401` khi thiếu phiên, `403` khi sai vai trò, `409` khi giao trước lấy và chỉ một bản ghi lấy khi gửi lại lệnh. Đây là kết quả gọi API thật từ thiết bị.
- Expo Go mở được màn hình đăng nhập bằng mật khẩu, danh sách **Vận đơn của tôi**, bộ lọc **Chờ lấy hàng** và chi tiết mẫu `MD247-1083`. Các màn hình này đang dùng dữ liệu xem thử. Nghiệm thu đăng nhập và nghiệp vụ qua giao diện sẽ thực hiện khi app nối API.

### Kiểm tra giao diện nối backend mock ngày 27/12/2026

Điện thoại Android 15 chạy Expo Go qua ADB reverse với `EXPO_PUBLIC_DELIVERY_API_URL=http://127.0.0.1:8080`. Backend Compose và hai đơn demo dùng cơ sở dữ liệu riêng cho ca chạy này. Các thao tác nghiệp vụ được thực hiện từ giao diện trên điện thoại.

| Ca | Kết quả |
| --- | --- |
| UAT-03, UAT-07 | Sai mật khẩu hiển thị lỗi. Đăng nhập thành công cho ba vai trò, lọc **Chờ lấy hàng** và mở chi tiết. Nhân viên giao hàng không có nút nhận kiện tại điểm tiếp nhận. Nhân viên điểm tiếp nhận có thể nhận kiện và không có nút xác nhận giao. Khi phiên quản lý hết hạn, app trở về trang đăng nhập và báo hết phiên. |
| UAT-01, UAT-08 | Nhân viên giao hàng nhận kiện tại shop, ghi lần giao thất bại và xác nhận đã giao. Lý do vẫn xem được trong lịch sử. Đơn còn lại được nhân viên điểm tiếp nhận nhận kiện và nhân viên giao hàng xác nhận đã giao. |
| UAT-05 | Tạm ngắt đồng bộ, giao xong tại shop và thấy **Chờ đồng bộ**. Sau khi sàn mock kết nối lại, app hiển thị **Đã đồng bộ** và sàn lưu `DELIVERED`. |
| UAT-06 | Với đơn điểm tiếp nhận, sàn rút trạng thái sẵn sàng khi mốc lấy còn chờ. App hiển thị **Cần kiểm tra đồng bộ**. Chỉ quản lý thấy lý do xung đột. Mốc giao vẫn chờ với số lần gửi bằng 0. Ca UI dùng bí danh `lead@demo.invalid` cho tài khoản quản lý trong cơ sở dữ liệu thử. |

`npm run typecheck` và `npx expo export --platform android` đều đạt với luồng nhân viên đã nối API. Kết quả trên dùng WebMduc247 mock cục bộ. Môi trường WebMduc247 thật thuộc M7.
