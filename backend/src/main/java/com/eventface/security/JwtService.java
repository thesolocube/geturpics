package com.eventface.security;

import com.eventface.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;

@Service
public class JwtService {
    private final SecretKey signingKey;
    private final long photographerTokenMinutes;
    private final long guestTokenHours;

    public JwtService(
            @Value("${app.jwt.secret:eventface-development-signing-key-change-before-production-2026}") String secret,
            @Value("${app.jwt.photographer-token-minutes:720}") long photographerTokenMinutes,
            @Value("${app.jwt.guest-token-hours:12}") long guestTokenHours
    ) {
        byte[] key = secret.startsWith("base64:")
                ? Decoders.BASE64.decode(secret.substring(7))
                : secret.getBytes(StandardCharsets.UTF_8);
        this.signingKey = Keys.hmacShaKeyFor(key);
        this.photographerTokenMinutes = photographerTokenMinutes;
        this.guestTokenHours = guestTokenHours;
    }

    public String issuePhotographerToken(User user) {
        return issue(user.getId(), user.getRole(), null, photographerTokenMinutes * 60L);
    }

    public String issueGuestToken(UUID eventId) {
        return issue(UUID.randomUUID(), "ROLE_GUEST", eventId, guestTokenHours * 3600L);
    }

    public AuthPrincipal parse(String token) {
        Claims claims = Jwts.parser().verifyWith(signingKey).build()
                .parseSignedClaims(token).getPayload();
        return new AuthPrincipal(
                UUID.fromString(claims.getSubject()),
                claims.get("role", String.class),
                claims.get("eventId", String.class) == null ? null : UUID.fromString(claims.get("eventId", String.class)),
                UUID.fromString(claims.getId())
        );
    }

    private String issue(UUID id, String role, UUID eventId, long ttlSeconds) {
        Instant now = Instant.now();
        var builder = Jwts.builder()
                .subject(id.toString())
                .id(UUID.randomUUID().toString())
                .claim("role", role)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plusSeconds(ttlSeconds)));
        if (eventId != null) {
            builder.claim("eventId", eventId.toString());
        }
        return builder.signWith(signingKey).compact();
    }
}
