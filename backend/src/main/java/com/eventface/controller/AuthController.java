package com.eventface.controller;

<<<<<<< HEAD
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
=======
import com.eventface.dto.AuthResponse;
import com.eventface.dto.LoginRequest;
import com.eventface.dto.RegisterRequest;
import com.eventface.dto.UserDto;
import com.eventface.entity.User;
import com.eventface.security.AuthFilter;
import com.eventface.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/auth")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.registerPhotographer(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/me")
    public ResponseEntity<UserDto> me(HttpServletRequest request) {
        User currentUser = (User) request.getAttribute(AuthFilter.CURRENT_USER_ATTR);
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Non authentifié.");
        }
        return ResponseEntity.ok(UserDto.fromEntity(currentUser));
>>>>>>> 57d6ade (feat: add admin dashboard and photographer auth/authorization)
    }
}
