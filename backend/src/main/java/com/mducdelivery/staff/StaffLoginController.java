package com.mducdelivery.staff;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
class StaffLoginController {
    private final StaffAuthentication authentication;

    StaffLoginController(StaffAuthentication authentication) {
        this.authentication = authentication;
    }

    @PostMapping("/auth/login")
    ResponseEntity<StaffAuthentication.LoginResult> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(authentication.login(request.username(), request.password()));
    }

    record LoginRequest(String username, String password) {
    }
}
