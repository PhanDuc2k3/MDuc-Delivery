package com.mduc.delivery.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@ConditionalOnProperty(name = "webmduc247.integration-mode", havingValue = "mock")
class DemoStaffAccounts implements ApplicationRunner {
    private final JdbcClient jdbc;
    private final PasswordEncoder passwords;
    private final String demoPassword;

    DemoStaffAccounts(JdbcClient jdbc, PasswordEncoder passwords,
                      @Value("${delivery.demo-password}") String demoPassword) {
        this.jdbc = jdbc;
        this.passwords = passwords;
        this.demoPassword = demoPassword;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (demoPassword.isBlank() || demoPassword.length() > 1024) {
            throw new IllegalStateException("Set DELIVERY_DEMO_PASSWORD to enable mock mode");
        }

        createAccount("courier@demo.invalid", "COURIER");
        createAccount("drop-center@demo.invalid", "DROP_CENTER_STAFF");
        createAccount("manager@demo.invalid", "MANAGER");
    }

    private void createAccount(String email, String role) {
        jdbc.sql("""
                INSERT INTO staff_account (email, password_hash, role, area_code, demo_only)
                VALUES (:email, :passwordHash, :role, 'DEMO_CITY', true)
                ON CONFLICT (lower(email)) DO NOTHING
                """)
                .param("email", email)
                .param("passwordHash", passwords.encode(demoPassword))
                .param("role", role)
                .update();
    }
}
