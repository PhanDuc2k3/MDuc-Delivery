# Thiết kế hệ thống

App React Native dùng Expo và TypeScript, hiển thị giao diện và gửi thao tác của nhân viên đến API Spring Boot. Backend kiểm tra quyền, áp dụng quy tắc trạng thái, lưu dữ liệu trong PostgreSQL và trao đổi với WebMduc247.

- Frontend nằm trong `mobile/`. Các màn hình được tổ chức theo tính năng trong `src/features/`, tài nguyên giao diện nằm trong `assets/`.
- Backend tổ chức theo nghiệp vụ. Package `shipment/` phụ trách vòng đời vận đơn. Các package `auth/` và `security/` dành cho xác thực và kiểm soát truy cập.
- Docker Compose đóng gói môi trường phát triển. Trong bản demo, backend mô phỏng WebMduc247 qua luồng xử lý sự kiện dự kiến dùng cho tích hợp thật.

Xem [kiến trúc và công nghệ](xong/09-kien-truc-va-cong-nghe.md) và [hạ tầng](../infrastructure/README.md).
