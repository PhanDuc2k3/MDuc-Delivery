# MDucDelivery

- Frontend React Native, Expo và TypeScript nằm trong `mobile/`. Đặt mã giao diện theo tính năng trong `src/features/` và tài nguyên trong `assets/`.
- Mã Java Spring Boot nằm trong `backend/`, package gốc `com.mduc.delivery`. Đặt nghiệp vụ trong module tương ứng và áp dụng quy tắc trạng thái, phân quyền tại backend.
- Đối chiếu phạm vi và hợp đồng trong `docs/` trước khi thay đổi nghiệp vụ hoặc API. Các thư mục rỗng là vị trí dành cho các tính năng trong thiết kế.
- Chạy `mvn -f backend/pom.xml verify` cho backend. Với frontend, vào `mobile/` và chạy `npm run typecheck` cùng `npx expo export --platform android`.
