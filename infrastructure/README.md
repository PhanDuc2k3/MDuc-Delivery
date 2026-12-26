# Hạ tầng

`docker-compose.yml` ở thư mục gốc định nghĩa môi trường phát triển gồm Spring Boot và PostgreSQL. PostgreSQL dùng volume `postgres-data` và chỉ truy cập được trong mạng Compose. Backend được công bố ở cổng 8080 trên loopback của máy chạy Docker. Đặt `DELIVERY_HTTP_PORT` nếu cần thay cổng host.

Đặt mật khẩu PostgreSQL bằng biến `POSTGRES_PASSWORD` của shell hoặc file `.env` cục bộ trước khi chạy. Thông tin chạy và kiểm tra dịch vụ nằm trong [README dự án](../README.md).

Log backend dùng mã sự kiện và loại sự kiện cho lỗi gửi outbox. Log HTTP của Spring bỏ phần nội dung yêu cầu và phản hồi ở hai bộ xử lý JSON. JDBC bỏ chi tiết lỗi do PostgreSQL trả về. PostgreSQL trên Compose dùng `log_error_verbosity=terse`. Chi tiết vận đơn yêu cầu phiên hợp lệ và địa bàn trùng khớp. [Giải thích cấu hình pgJDBC](https://jdbc.postgresql.org/documentation/use/)
