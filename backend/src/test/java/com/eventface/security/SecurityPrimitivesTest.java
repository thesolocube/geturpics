package com.eventface.security;

import com.eventface.entity.User;
import com.eventface.entity.UserStatus;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class SecurityPrimitivesTest {

    @Test
    void passwordHasherHashesAndVerifiesPasswords() {
        PasswordHasher hasher = new PasswordHasher();
        String hash = hasher.hash("secret123");

        assertNotNull(hash);
        assertTrue(hash.contains(":"));
        assertTrue(hasher.matches("secret123", hash));
        assertFalse(hasher.matches("wrongpass", hash));
        assertFalse(hasher.matches("secret123", "invalid-format"));
    }

    @Test
    void tokenServiceGeneratesAndVerifiesTokens() {
        TokenService tokenService = new TokenService("test-secret-key-123456", 24, new ObjectMapper());
        UUID userId = UUID.randomUUID();
        User user = User.builder()
                .id(userId)
                .email("photo@example.com")
                .role("ROLE_PHOTOGRAPHER")
                .status(UserStatus.APPROVED)
                .build();

        String token = tokenService.generateToken(user);
        Optional<UUID> extracted = tokenService.verifyAndExtractUserId(token);

        assertTrue(extracted.isPresent());
        assertEquals(userId, extracted.get());
        assertTrue(tokenService.verifyAndExtractUserId(token + "tampered").isEmpty());
        assertTrue(tokenService.verifyAndExtractUserId("not-a-token").isEmpty());
    }
}
