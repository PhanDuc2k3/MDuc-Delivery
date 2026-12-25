package com.mduc.delivery.security;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

import jakarta.servlet.DispatcherType;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.authorization.AuthorizationDecision;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.crypto.password.Pbkdf2PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;

@Configuration
class SecurityConfiguration {
    @Bean
    PasswordEncoder passwordEncoder() {
        return Pbkdf2PasswordEncoder.defaultsForSpringSecurity_v5_8();
    }

    @Bean
    @Order(1)
    SecurityFilterChain orderEventSecurity(HttpSecurity http,
            @Value("${webmduc247.integration-mode}") String mode,
            @Value("${webmduc247.order-event-token}") String token) throws Exception {
        byte[] expected = token.getBytes(StandardCharsets.UTF_8);
        boolean enabled = "mock".equals(mode) && !token.isBlank();
        return http
                .securityMatcher("/internal/order-events")
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(sessions -> sessions.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(errors -> errors.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
                .authorizeHttpRequests(access -> access
                        .requestMatchers(HttpMethod.POST).access((authentication, context) -> {
                            String supplied = context.getRequest().getHeader("X-Order-Event-Token");
                            return new AuthorizationDecision(enabled && supplied != null
                                    && MessageDigest.isEqual(expected, supplied.getBytes(StandardCharsets.UTF_8)));
                        })
                        .anyRequest().denyAll())
                .build();
    }

    @Bean
    SecurityFilterChain apiSecurity(HttpSecurity http) throws Exception {
        return http
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(sessions -> sessions.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(access -> access
                        .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                        .requestMatchers(HttpMethod.GET, "/actuator/health").permitAll()
                        .requestMatchers(HttpMethod.POST, "/auth/login").permitAll()
                        .requestMatchers("/shipments", "/shipments/**")
                        .hasAnyRole("COURIER", "DROP_CENTER_STAFF", "MANAGER")
                        .anyRequest().denyAll())
                .oauth2ResourceServer(resource -> resource.opaqueToken(Customizer.withDefaults()))
                .build();
    }
}
