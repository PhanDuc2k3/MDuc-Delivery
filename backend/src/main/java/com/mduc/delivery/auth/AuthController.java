package com.mduc.delivery.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
class AuthController {
    private final StaffAuthentication staffAuthentication;

    AuthController(StaffAuthentication staffAuthentication) {
        this.staffAuthentication = staffAuthentication;
    }

    @PostMapping("/auth/login")
    StaffAuthentication.LoginResult login(@Valid @RequestBody Credentials credentials) {
        return staffAuthentication.login(credentials.email(), credentials.password());
    }

    record Credentials(
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Size(max = 1024) String password) {}
}
