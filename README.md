# MDuc-Delivery

MDucDelivery hỗ trợ nhân viên vận chuyển xác nhận lấy hàng từ shop và giao hàng cho khách, đồng thời cập nhật trạng thái về WebMduc247.

## Cấu trúc dự án

```text
backend/
└── src/
    ├── main/
    │   ├── java/com/mducdelivery/
    │   │   ├── shipment/
    │   │   ├── staff/
    │   │   └── integration/webmduc247/
    │   └── resources/
    │       ├── db/migration/
    │       └── demo/
    └── test/java/com/mducdelivery/
mobile/
└── src/
    ├── app/
    ├── api/
    └── features/
        ├── auth/
        └── shipments/
docs/
├── chua-xong/
└── xong/
```

**`backend/`** dành cho Java Spring Boot. Mỗi nghiệp vụ đặt API, quy tắc và phần lưu dữ liệu liên quan trong cùng package. `shipment/` phụ trách vòng đời, lịch sử và sự kiện đồng bộ vận đơn. `staff/` phụ trách đăng nhập và quyền nhân viên. `integration/webmduc247/` xử lý hợp đồng của sàn và chứa phần mô phỏng sàn. Script thay đổi schema nằm ở `resources/db/migration/`, dữ liệu mẫu nằm ở `resources/demo/` và các bài kiểm thử backend nằm ở `src/test/`.

**`mobile/`** dành cho React Native, Expo và TypeScript. Mình chọn `src/app/` cho tuyến màn hình theo cấu trúc Expo Router. Giao diện và trạng thái riêng của từng nghiệp vụ nằm trong `features/auth/` và `features/shipments/`. `src/api/` chứa phần dùng chung để gọi API MDucDelivery, xử lý phiên đăng nhập và phản hồi lỗi. [Cấu trúc `src/app` của Expo Router](https://docs.expo.dev/router/reference/src-directory/)

App gọi backend MDucDelivery. Backend chịu trách nhiệm truy cập PostgreSQL và trao đổi với WebMduc247. Dữ liệu demo và cấu hình kết nối sàn thuộc backend.

## Chạy mốc đầu trên Android

Chuẩn bị Java 21, Maven, Node.js 24, Docker đang chạy và máy ảo Android hoặc điện thoại với Expo Go tương thích Expo SDK 58. Từ thư mục gốc, chạy PostgreSQL và backend trong PowerShell.

```powershell
docker compose up -d --wait postgres
$env:SPRING_PROFILES_ACTIVE = 'demo'
$env:MDUC_DEMO_PASSWORD = 'delivery-demo-local'
mvn -f backend/pom.xml spring-boot:run
```

Backend mặc định dùng PostgreSQL ở cổng `5433` và phục vụ API cổng `8080`. Nếu đã có PostgreSQL, có thể dùng database riêng bằng `MDUC_DB_URL`, `MDUC_DB_USER` và `MDUC_DB_PASSWORD`.

Mở cửa sổ PowerShell khác ở thư mục gốc để chạy app.

```powershell
Set-Location mobile
Copy-Item .env.example .env
npm.cmd ci
npm.cmd run android
```

Trên điện thoại thật, đặt `EXPO_PUBLIC_API_BASE_URL` trong `mobile/.env` thành `http://<IP-LAN-máy-tính>:8080`, đặt `MDUC_BIND_ADDRESS` thành `0.0.0.0` trước khi chạy backend, rồi dùng `npm.cmd start` và quét mã QR trên cùng mạng phát triển. [Địa chỉ host từ máy ảo Android](https://developer.android.com/studio/run/emulator-networking-address)

Đăng nhập bằng `demo.courier` và mật khẩu đã đặt trong `MDUC_DEMO_PASSWORD`. App sẽ hiển thị vận đơn `MDUC-DEMO-001` ở trạng thái **Chờ lấy hàng**. Profile `demo` cũng tạo `demo.counter` và `demo.manager`. Mốc này gồm đăng nhập và xem danh sách vận đơn. Hai thao tác nhận/giao và luồng đồng bộ với sàn thuộc các mốc tiếp theo.

Xem [hồ sơ dự án và thứ tự duyệt](docs/README.md).
