# Bàn giao API cho app Android

Backend demo dùng hai vận đơn đã thanh toán và ba vai trò nội bộ. Bật `WEBMDUC247_INTEGRATION_MODE=mock` và cấp `DELIVERY_DEMO_PASSWORD` trước khi khởi tạo cơ sở dữ liệu demo. Xem [hợp đồng API](API_SPECIFICATION.md) và [kết quả nghiệm thu](chua-xong/11-ke-hoach-va-nghiem-thu.md#kết-quả-kiểm-thử-m6).

## Kết nối môi trường phát triển

Compose mặc định công bố backend tại `127.0.0.1:8080`. Có thể đặt `DELIVERY_HTTP_PORT=18080` trong file `.env` của Compose nếu Windows giữ cổng mặc định. Kiểm tra cổng thực tế bằng `docker compose port backend 8080`, sau đó gọi `GET /actuator/health` từ máy phát triển và xác nhận `{"status":"UP"}`.

| Môi trường | URL backend |
| --- | --- |
| Máy phát triển, Compose ở cổng mặc định | `http://127.0.0.1:8080` |
| Điện thoại USB hoặc emulator qua ADB reverse | `http://127.0.0.1:8080` sau khi chuyển tiếp cổng |
| Android Emulator dùng địa chỉ máy chủ giả lập | `http://10.0.2.2:8080`. Thay `8080` bằng cổng Compose thực tế nếu đã đổi. |
| Thiết bị dùng Wi-Fi | URL HTTPS của môi trường thử nghiệm mà thiết bị truy cập được. Cổng Compose trên loopback chỉ nhận kết nối từ máy phát triển. |

Trên thiết bị USB đã được cấp quyền gỡ lỗi, chạy `adb devices -l` và kiểm tra thiết bị ở trạng thái `device`. Dùng `adb reverse tcp:8080 tcp:8080` cho cổng mặc định hoặc `adb reverse tcp:8080 tcp:18080` nếu cổng host là 18080. Mở `http://127.0.0.1:8080/actuator/health` bằng trình duyệt trên thiết bị để kiểm tra đường kết nối. Nếu chạy Metro qua USB, chuyển tiếp thêm cổng Metro bằng `adb reverse tcp:8081 tcp:8081`. [Hướng dẫn ADB reverse của Android](https://developer.android.com/develop/ui/views/layout/webapps/access-local-server)

Đặt `EXPO_PUBLIC_DELIVERY_API_URL` trong `mobile/.env.local` trước khi khởi động Metro hoặc xuất bundle. Khi có URL, app mở luồng nhân viên dùng API. Khi để trống, app mở bản xem thử. Với ADB reverse theo ví dụ trên, dùng `EXPO_PUBLIC_DELIVERY_API_URL=http://127.0.0.1:8080`. Dùng HTTPS cho môi trường thử nghiệm qua mạng. Biến Expo chỉ chứa URL công khai, còn phiên nhân viên được giữ trong bộ nhớ app đến khi đăng xuất, hết hạn hoặc đóng app. [Biến môi trường Expo](https://docs.expo.dev/guides/environment-variables/)

## Đăng nhập và phiên

`POST /auth/login` nhận JSON sau. Tài khoản điểm tiếp nhận và quản lý lần lượt là `drop-center@demo.invalid` và `manager@demo.invalid`.

```json
{"email":"courier@demo.invalid","password":"<mật khẩu demo đã cấp>"}
```

Ví dụ phản hồi `200`.

```json
{
  "accessToken": "<mã phiên>",
  "tokenType": "Bearer",
  "expiresAt": "2026-12-27T08:00:00Z",
  "staff": {"id": 1, "email": "courier@demo.invalid", "role": "COURIER", "areaCode": "DEMO_CITY"}
}
```

Gửi `Authorization: Bearer <mã phiên>` cho mọi API vận đơn. Phiên có hiệu lực tám giờ. Khi API vận đơn trả `401`, xóa phiên hiện tại và yêu cầu đăng nhập lại. Các yêu cầu JSON dùng `Content-Type: application/json`.

## Danh sách, chi tiết và thao tác

`GET /shipments?status=WAITING_PICKUP&page=0&size=20` trả `200` với `items`, `page`, `size`, `hasNext`. `status` là tùy chọn. Dùng `items[].id` để mở `GET /shipments/{id}`. Địa chỉ dùng trong danh sách nằm ở `pickupAddress` và `deliveryAddress`. Tên và số điện thoại nằm trong chi tiết theo quyền địa bàn.

Ví dụ phản hồi `200` của chi tiết trước khi nhận kiện.

```json
{
  "shipment": {
    "id": 1,
    "shipmentRef": "MD-6fc2fc75-461c-45e3-88ef-6591782ae6dc",
    "shopOrderId": "DEMO-ORDER-001",
    "groupId": "DEMO-GROUP-001",
    "storeId": "DEMO-SHOP-001",
    "areaCode": "DEMO_CITY",
    "status": "WAITING_PICKUP",
    "handoverMethod": "SHOP_PICKUP",
    "readyOrderVersion": 1,
    "pickup": {"address": "Địa chỉ shop mẫu", "contactName": "Nhân viên shop mẫu", "contactPhone": "0000000001"},
    "delivery": {"address": "Địa chỉ giao mẫu", "contactName": "Người nhận mẫu", "contactPhone": "0000000002"},
    "updatedAt": "2026-12-27T00:00:00Z"
  },
  "needsMoreInformation": false,
  "history": [
    {"action":"OrderReadyForShipment.v1","previousStatus":null,"resultingStatus":"WAITING_PICKUP","source":"WEBMDUC247","staffAccountId":null,"occurredAt":"2026-12-27T00:00:00Z","reason":null}
  ],
  "sync": {"status": "NOT_REQUIRED", "lastError": null, "label": null}
}
```

| Trạng thái và quyền | Yêu cầu |
| --- | --- |
| `WAITING_PICKUP`, đủ thông tin và đúng vai trò theo `handoverMethod` | `POST /shipments/{id}/pickup` với `{"readyOrderVersion":1}`. Dùng phiên bản từ lần mở chi tiết để xác nhận. `COURIER` nhận tại shop, `DROP_CENTER_STAFF` nhận tại điểm tiếp nhận. |
| `IN_TRANSIT` và `COURIER` | `POST /shipments/{id}/deliver` với thân rỗng, hoặc `POST /shipments/{id}/delivery-failures` với `{"reason":"Khách hẹn giao lại"}`. |
| `PREPARATION_RESUMED` hoặc `DELIVERED` | Hiển thị chi tiết theo quyền và ẩn nút thao tác. Đơn `PREPARATION_RESUMED` được ẩn khỏi danh sách. |

Ba lệnh trả `204` với thân rỗng khi thành công. Sau đó tải lại chi tiết và làm mới danh sách. Hiển thị nhãn nghiệp vụ theo `shipment.status` và nhãn đồng bộ theo `sync.label`. Vận đơn có thể đã `DELIVERED` trong khi `sync.status` còn `PENDING`. Khi `sync.status = FAILED`, tài khoản quản lý cùng địa bàn có thể thấy `sync.lastError`. Chỉ gửi lại lệnh `delivery-failures` khi nhân viên xác nhận ghi một lần giao thất bại mới.

| Mã HTTP | Xử lý phía app |
| --- | --- |
| `400` | Kiểm tra dữ liệu nhập hoặc tải lại chi tiết khi vận đơn thiếu thông tin cần bàn giao. |
| `401` | Đăng nhập lại khi phiên thiếu, hết hạn hoặc bị thu hồi. |
| `403` | Thông báo thiếu quyền và tải lại danh sách nếu địa bàn hoặc vai trò đã đổi. |
| `404` | Quay về danh sách và làm mới. |
| `409` | Tải lại chi tiết. Nếu lần báo sẵn sàng đã đổi, yêu cầu nhân viên xem và xác nhận lại trước khi gửi. |

## Chạy các ca kiểm thử

`mvn -f backend/pom.xml verify` chạy [các ca JUnit](../backend/src/test/java/com/mduc/delivery/shipment/ShipmentApiTest.java) với PostgreSQL 16 qua Testcontainers khi Docker Engine hoạt động. Với một PostgreSQL thử nghiệm riêng, đặt `MDUC_TEST_JDBC_URL`, `MDUC_TEST_JDBC_USER` và `MDUC_TEST_JDBC_PASSWORD`. Tài khoản cần quyền tạo schema tự động cho mỗi ca. Báo cáo Surefire nằm trong `backend/target/surefire-reports/`.

Dùng hai vận đơn trên một cơ sở dữ liệu demo mới để chạy các ca Android. Kiểm tra đăng nhập, lọc danh sách, mở chi tiết chứa địa chỉ đúng, các nút thao tác theo vai trò, giao lại sau thất bại và trạng thái đồng bộ. Xem [biên bản nghiệm thu](chua-xong/11-ke-hoach-va-nghiem-thu.md#kết-quả-kiểm-thử-m6).
