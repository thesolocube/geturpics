package com.eventface.controller;

import com.eventface.dto.AuthRequest;
import com.eventface.dto.AuthResponse;
import com.eventface.dto.PhotographerDto;
import com.eventface.security.AuthPrincipal;
import com.eventface.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;

    @PostMapping("/register")
    public AuthResponse register(@Valid @RequestBody AuthRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody AuthRequest request) {
        return authService.login(request);
    }

    @GetMapping("/me")
    public PhotographerDto me(@AuthenticationPrincipal AuthPrincipal principal) {
        return authService.getPhotographer(principal.id());
    }
}
