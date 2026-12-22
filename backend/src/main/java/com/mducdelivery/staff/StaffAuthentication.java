package com.mducdelivery.staff;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.UUID;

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
    private final JdbcClient jdbc;
    private final PasswordEncoder passwords;
    private final SecureRandom random = new SecureRandom();
    private final String unknownAccountHash;

    StaffAuthentication(JdbcClient jdbc, PasswordEncoder passwords) {
        this.jdbc = jdbc;
        this.passwords = passwords;
        this.unknownAccountHash = passwords.encode(UUID.randomUUID().toString());
    }

    @Transactional
    public LoginResult login(String username, String password) {
        if (username == null || username.isBlank() || username.length() > 80 || password == null
                || password.isBlank() || password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }

        var account = jdbc.sql("""
                SELECT id, display_name, role, service_area, password_hash FROM staff_account
                WHERE username = :username AND active
                """).param("username", username.strip()).query((row, index) -> new LoginAccount(
                new StaffIdentity(row.getObject("id", UUID.class), row.getString("display_name"),
                        row.getString("role"), row.getString("service_area")), row.getString("password_hash")))
                .optional();

        if (!passwords.matches(password, account.map(LoginAccount::passwordHash).orElse(unknownAccountHash))
                || account.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }

        StaffIdentity staff = account.orElseThrow().staff();
        byte[] tokenBytes = new byte[32];
        random.nextBytes(tokenBytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(tokenBytes);

        jdbc.sql("DELETE FROM staff_session WHERE staff_id = :staffId AND expires_at <= CURRENT_TIMESTAMP")
                .param("staffId", staff.id()).update();
        jdbc.sql("""
                INSERT INTO staff_session (token_hash, staff_id, expires_at)
                VALUES (:tokenHash, :staffId, CURRENT_TIMESTAMP + INTERVAL '8 hours')
                """).param("tokenHash", tokenHash(token)).param("staffId", staff.id()).update();
        return new LoginResult(token, staff);
    }

    @Override
    public OAuth2AuthenticatedPrincipal introspect(String token) {
        return jdbc.sql("""
                SELECT a.username, a.service_area, a.role FROM staff_session s
                JOIN staff_account a ON a.id = s.staff_id
                WHERE s.token_hash = :tokenHash AND s.expires_at > CURRENT_TIMESTAMP AND a.active
                """).param("tokenHash", tokenHash(token))
                .query((row, index) -> (OAuth2AuthenticatedPrincipal) new DefaultOAuth2AuthenticatedPrincipal(
                        row.getString("username"), Map.of("serviceArea", row.getString("service_area")),
                        List.of(new SimpleGrantedAuthority("ROLE_" + row.getString("role")))))
                .optional().orElseThrow(() -> new BadOpaqueTokenException("Invalid session"));
    }

    private static String tokenHash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException error) {
            throw new IllegalStateException("SHA-256 is unavailable", error);
        }
    }

    private record LoginAccount(StaffIdentity staff, String passwordHash) {
    }

    record LoginResult(String accessToken, StaffIdentity staff) {
    }
}
