package com.eventface.service;

import com.eventface.dto.AdminStatsDto;
import com.eventface.dto.AuthResponse;
import com.eventface.dto.LoginRequest;
import com.eventface.dto.RegisterRequest;
import com.eventface.dto.UserDto;
import com.eventface.entity.User;
import com.eventface.entity.UserStatus;
import com.eventface.repository.EventRepository;
import com.eventface.repository.UserRepository;
import com.eventface.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthAndAdminServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private EventRepository eventRepository;

    @Mock
    private JwtService jwtService;

    private PasswordEncoder passwordEncoder;
    private AuthService authService;
    private AdminService adminService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        authService = new AuthService(userRepository, passwordEncoder, jwtService);
        adminService = new AdminService(userRepository, eventRepository);
    }

    @Test
    void registerPhotographerCreatesPendingAccount() {
        when(userRepository.existsByEmailIgnoreCase("jean@example.com")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(UUID.randomUUID());
            return u;
        });

        AuthResponse response = authService.registerPhotographer(
                new RegisterRequest("Jean Dupont", "Jean@Example.com", "password123")
        );

        assertNull(response.getToken());
        assertNotNull(response.getUser());
        assertEquals("jean@example.com", response.getUser().getEmail());
        assertEquals("ROLE_PHOTOGRAPHER", response.getUser().getRole());
        assertEquals(UserStatus.PENDING, response.getUser().getStatus());
    }

    @Test
    void loginBlocksPendingAndRejectedPhotographers() {
        User pendingUser = User.builder()
                .id(UUID.randomUUID())
                .email("pending@example.com")
                .passwordHash(passwordEncoder.encode("password123"))
                .role("ROLE_PHOTOGRAPHER")
                .status(UserStatus.PENDING)
                .build();
        when(userRepository.findByEmailIgnoreCase("pending@example.com")).thenReturn(Optional.of(pendingUser));

        ResponseStatusException pendingEx = assertThrows(ResponseStatusException.class,
                () -> authService.login(new LoginRequest("pending@example.com", "password123")));
        assertEquals(HttpStatus.FORBIDDEN, pendingEx.getStatusCode());

        pendingUser.setStatus(UserStatus.REJECTED);
        ResponseStatusException rejectedEx = assertThrows(ResponseStatusException.class,
                () -> authService.login(new LoginRequest("pending@example.com", "password123")));
        assertEquals(HttpStatus.FORBIDDEN, rejectedEx.getStatusCode());
    }

    @Test
    void loginSucceedsForApprovedPhotographer() {
        User approvedUser = User.builder()
                .id(UUID.randomUUID())
                .email("ok@example.com")
                .fullName("Ok Photo")
                .passwordHash(passwordEncoder.encode("password123"))
                .role("ROLE_PHOTOGRAPHER")
                .status(UserStatus.APPROVED)
                .build();
        when(userRepository.findByEmailIgnoreCase("ok@example.com")).thenReturn(Optional.of(approvedUser));
        when(jwtService.issuePhotographerToken(approvedUser)).thenReturn("jwt-token-123");

        AuthResponse response = authService.login(new LoginRequest("ok@example.com", "password123"));
        assertEquals("jwt-token-123", response.getToken());
        assertEquals(UserStatus.APPROVED, response.getUser().getStatus());
    }

    @Test
    void adminCanApproveAndRejectPhotographerAndGetStats() {
        UUID id = UUID.randomUUID();
        User photographer = User.builder()
                .id(id)
                .email("p@example.com")
                .fullName("Photographe Test")
                .passwordHash("hash")
                .role("ROLE_PHOTOGRAPHER")
                .status(UserStatus.PENDING)
                .build();

        when(userRepository.findById(id)).thenReturn(Optional.of(photographer));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));
        when(eventRepository.countByPhotographerId(id)).thenReturn(2L);

        UserDto approved = adminService.updatePhotographerStatus(id, UserStatus.APPROVED);
        assertEquals(UserStatus.APPROVED, approved.getStatus());
        assertEquals(2L, approved.getEventCount());

        UserDto rejected = adminService.updatePhotographerStatus(id, UserStatus.REJECTED);
        assertEquals(UserStatus.REJECTED, rejected.getStatus());

        when(userRepository.countByRoleAndStatus("ROLE_PHOTOGRAPHER", UserStatus.PENDING)).thenReturn(1L);
        when(userRepository.countByRoleAndStatus("ROLE_PHOTOGRAPHER", UserStatus.APPROVED)).thenReturn(3L);
        when(userRepository.countByRoleAndStatus("ROLE_PHOTOGRAPHER", UserStatus.REJECTED)).thenReturn(1L);

        AdminStatsDto stats = adminService.getStats();
        assertEquals(1L, stats.getPendingCount());
        assertEquals(3L, stats.getApprovedCount());
        assertEquals(1L, stats.getRejectedCount());
        assertEquals(5L, stats.getTotalCount());
    }
}
