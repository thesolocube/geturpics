package com.eventface.dto;

import com.eventface.entity.User;

import java.util.UUID;

public record PhotographerDto(UUID id, String email, String role) {
    public static PhotographerDto from(User user) {
        return new PhotographerDto(user.getId(), user.getEmail(), user.getRole());
    }
}
