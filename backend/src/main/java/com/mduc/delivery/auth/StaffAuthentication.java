package com.mduc.delivery.auth;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.DefaultOAuth2AuthenticatedPrincipal;
import org.springframework.security.oauth2.core.OAuth2AuthenticatedPrincipal;
import org.springframework.security.oauth2.server.resource.introspection.BadOpaqueTokenException;
import org.springframework.security.oauth2.server.resource.introspection.OpaqueTokenIntrospector;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
class StaffAuthentication implements OpaqueTokenIntrospector {
    private static final Duration SESSION_DURATION = Duration.ofHours(8);
    private static final Pattern TOKEN_FORMAT = Pattern.compile("[A-Za-z0-9_-]{43}");

    private final JdbcClient jdbc;
    private final PasswordEncoder passwords;
    private final boolean demoEnabled;
    private final SecureRandom random = new SecureRandom();
    private final String fallbackPasswordHash;

    StaffAuthentication(JdbcClient jdbc, PasswordEncoder passwords,
                        @Value("${webmduc247.integration-mode}") String integrationMode) {
        this.jdbc = jdbc;
        this.passwords = passwords;
        this.demoEnabled = "mock".equals(integrationMode);
        this.fallbackPasswordHash = passwords.encode(newToken());
    }

    @Transactional
    public LoginResult login(String email, String password) {
        var account = jdbc.sql("""
                SELECT id, email, role, area_code, password_hash
                FROM staff_account
                WHERE lower(email) = lower(:email) AND active AND (:demoEnabled OR NOT demo_only)
                """)
                .param("email", email)
                .param("demoEnabled", demoEnabled)
                .query((row, index) -> new Account(
                        new Staff(row.getLong("id"), row.getString("email"),
                                row.getString("role"), row.getString("area_code")),
                        row.getString("password_hash")))
                .optional();

        boolean passwordMatches = passwords.matches(password, account.map(Account::passwordHash)
                .orElse(fallbackPasswordHash));
        if (!passwordMatches || account.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid staff credentials");
        }

        Staff staff = account.orElseThrow().staff();
        String token = newToken();
        OffsetDateTime expiresAt = OffsetDateTime.now(ZoneOffset.UTC).plus(SESSION_DURATION);
        jdbc.sql("""
                DELETE FROM staff_session WHERE staff_account_id = :id AND expires_at <= CURRENT_TIMESTAMP
                """)
                .param("id", staff.id())
                .update();
        jdbc.sql("""
                INSERT INTO staff_session (token_hash, staff_account_id, expires_at)
                VALUES (:tokenHash, :id, :expiresAt)
                """)
                .param("tokenHash", tokenHash(token))
                .param("id", staff.id())
                .param("expiresAt", expiresAt)
                .update();
        return new LoginResult(token, "Bearer", expiresAt, staff);
    }

    @Override
    public OAuth2AuthenticatedPrincipal introspect(String token) {
        if (!TOKEN_FORMAT.matcher(token).matches()) {
            throw new BadOpaqueTokenException("Invalid staff session");
        }

        return jdbc.sql("""
                SELECT staff.id, staff.email, staff.role, staff.area_code
                FROM staff_session session
                JOIN staff_account staff ON staff.id = session.staff_account_id
                WHERE session.token_hash = :tokenHash AND session.expires_at > CURRENT_TIMESTAMP
                    AND staff.active AND (:demoEnabled OR NOT staff.demo_only)
                """)
                .param("tokenHash", tokenHash(token))
                .param("demoEnabled", demoEnabled)
                .query((row, index) -> new DefaultOAuth2AuthenticatedPrincipal(
                        row.getString("email"),
                        Map.of("staffId", row.getLong("id"), "role", row.getString("role"),
                                "areaCode", row.getString("area_code")),
                        List.of(new SimpleGrantedAuthority("ROLE_" + row.getString("role")))))
                .optional()
                .orElseThrow(() -> new BadOpaqueTokenException("Invalid staff session"));
    }

    private String newToken() {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private static byte[] tokenHash(String token) {
        try {
            return MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.US_ASCII));
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 unavailable", exception);
        }
    }

    record LoginResult(String accessToken, String tokenType, OffsetDateTime expiresAt, Staff staff) {}

    record Staff(long id, String email, String role, String areaCode) {}

    private record Account(Staff staff, String passwordHash) {}
}
