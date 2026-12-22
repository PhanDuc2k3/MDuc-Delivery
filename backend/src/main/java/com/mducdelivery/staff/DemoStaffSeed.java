package com.mducdelivery.staff;

import java.nio.charset.StandardCharsets;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Profile("demo")
class DemoStaffSeed implements ApplicationRunner {
    private final JdbcClient jdbc;
    private final PasswordEncoder passwords;
    private final String demoPassword;

    DemoStaffSeed(JdbcClient jdbc, PasswordEncoder passwords, @Value("${delivery.demo-password}") String demoPassword) {
        this.jdbc = jdbc;
        this.passwords = passwords;
        this.demoPassword = demoPassword;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (demoPassword.isBlank() || demoPassword.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalStateException("The demo profile requires MDUC_DEMO_PASSWORD (1 to 72 UTF-8 bytes)");
        }
        seed("demo.courier", "Nhân viên giao hàng", "COURIER");
        seed("demo.counter", "Nhân viên điểm tiếp nhận", "PICKUP_POINT_STAFF");
        seed("demo.manager", "Quản lý vận chuyển", "MANAGER");
    }

    private void seed(String username, String name, String role) {
        jdbc.sql("""
                INSERT INTO staff_account (id, username, password_hash, display_name, role, service_area)
                VALUES (:id, :username, :passwordHash, :name, :role, 'DEMO_CITY')
                ON CONFLICT (id) DO UPDATE SET password_hash = EXCLUDED.password_hash
                """).param("id", UUID.nameUUIDFromBytes(("mduc-demo:" + username).getBytes(StandardCharsets.UTF_8)))
                .param("username", username).param("passwordHash", passwords.encode(demoPassword))
                .param("name", name).param("role", role).update();
    }
}
