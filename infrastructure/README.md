# Hạ tầng

`docker-compose.yml` ở thư mục gốc định nghĩa môi trường phát triển gồm Spring Boot và PostgreSQL. PostgreSQL dùng volume `postgres-data` và chỉ truy cập được trong mạng Compose. Backend được công bố ở cổng 8080 trên loopback của máy chạy Docker.

Đặt mật khẩu PostgreSQL bằng biến `POSTGRES_PASSWORD` của shell hoặc file `.env` cục bộ trước khi chạy. Thông tin chạy và kiểm tra dịch vụ nằm trong [README dự án](../README.md).
