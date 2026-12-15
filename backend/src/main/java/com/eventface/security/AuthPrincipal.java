package com.eventface.security;

import java.util.UUID;

public record AuthPrincipal(UUID id, String role, UUID eventId, UUID tokenId) {
    public boolean isGuest() {
        return "ROLE_GUEST".equals(role);
    }
}
