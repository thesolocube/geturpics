package com.eventface.service;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class GuestSearchGrantService {
    private final JdbcTemplate jdbcTemplate;

    @Transactional
    public UUID create(UUID eventId, UUID guestTokenId, Collection<UUID> photoIds) {
        UUID searchId = UUID.randomUUID();
        List<String> ids = photoIds.stream().distinct().map(UUID::toString).toList();
        String photoIdsJson = ids.stream()
                .map(id -> "\"" + id + "\"")
                .collect(Collectors.joining(",", "[", "]"));
        jdbcTemplate.update("""
                INSERT INTO guest_search_sessions (id, event_id, guest_token_id, photo_ids, expires_at)
                VALUES (?, ?, ?, CAST(? AS jsonb), now() + interval '12 hours')
                """, searchId, eventId, guestTokenId, photoIdsJson);
        return searchId;
    }

    @Transactional(readOnly = true)
    public boolean allows(UUID eventId, UUID guestTokenId, UUID photoId) {
        Boolean allowed = jdbcTemplate.queryForObject("""
                SELECT EXISTS (
                    SELECT 1 FROM guest_search_sessions
                    WHERE event_id = ? AND guest_token_id = ? AND expires_at > now()
                      AND photo_ids ? ?
                )
                """, Boolean.class, eventId, guestTokenId, photoId.toString());
        return Boolean.TRUE.equals(allowed);
    }

    @Transactional(readOnly = true)
    public boolean allowsSearch(UUID searchId, UUID eventId, UUID guestTokenId, Collection<UUID> photoIds) {
        List<String> allowedIds = jdbcTemplate.queryForList("""
                SELECT jsonb_array_elements_text(photo_ids)
                FROM guest_search_sessions
                WHERE id = ? AND event_id = ? AND guest_token_id = ? AND expires_at > now()
                """, String.class, searchId, eventId, guestTokenId);
        return !photoIds.isEmpty() && allowedIds.containsAll(photoIds.stream().map(UUID::toString).toList());
    }
}
