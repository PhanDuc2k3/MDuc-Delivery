# MDucDelivery

Ứng dụng Android cho nhân viên vận chuyển và backend quản lý vận đơn, đồng bộ trạng thái với WebMduc247.

| Đường dẫn | Nội dung |
| --- | --- |
| [`mobile/`](mobile/) | React Native, Expo và TypeScript. |
| [`backend/`](backend/) | Java 21, Spring Boot, Maven và kết nối PostgreSQL. |
| [`docs/`](docs/README.md) | Yêu cầu, nghiệp vụ, thiết kế, API và kế hoạch triển khai. |
| [`infrastructure/`](infrastructure/README.md) | Tài liệu hạ tầng cho môi trường phát triển. |

Frontend mở luồng nhân viên qua API khi có `EXPO_PUBLIC_DELIVERY_API_URL`. Có thể để trống URL để mở bản xem thử. Backend demo có đăng nhập nội bộ, quản lý vận đơn và đồng bộ WebMduc247 mock. Xem [bàn giao API cho app Android](docs/APP_API_HANDOFF.md).

## Frontend Expo

Cài Node.js LTS và Expo Go tương thích với Expo SDK 58. Từ thư mục gốc, chạy:

```powershell
cd mobile
npm ci
npm start
```

Kết nối máy tính và điện thoại vào cùng mạng Wi-Fi. Dùng **Scan QR code** trong Expo Go hoặc nhập URL `exp://` do terminal in ra.

Nếu dùng Android qua USB và đã cài ADB, chạy `npm start -- --localhost --port 8081`, rồi chạy `adb reverse tcp:8081 tcp:8081` trong terminal khác. Nhập `exp://127.0.0.1:8081` vào Expo Go.

## Backend và PostgreSQL

Cài JDK 21 và Maven 3.6.3 trở lên để build backend cục bộ.

```powershell
mvn -f backend/pom.xml verify
```

Để chạy cả backend và PostgreSQL, bật Docker Engine. Tạo file `.env` ở thư mục gốc với `POSTGRES_PASSWORD` đặt thành mật khẩu dành riêng cho máy phát triển, rồi chạy các lệnh sau.

```powershell
docker compose up --build -d
Invoke-RestMethod http://localhost:8080/actuator/health
```

Khi cả backend và database đã sẵn sàng, endpoint trả về `UP`. Xem cấu hình cổng và lưu trữ tại [tài liệu hạ tầng](infrastructure/README.md).
