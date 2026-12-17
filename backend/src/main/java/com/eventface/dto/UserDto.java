package com.eventface.dto;

import com.eventface.entity.User;
import com.eventface.entity.UserStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserDto {
    private UUID id;
    private String email;
    private String fullName;
    private String role;
    private UserStatus status;
    private Instant createdAt;
    private long eventCount;

    public static UserDto fromEntity(User user) {
        return fromEntity(user, 0L);
    }

    public static UserDto fromEntity(User user, long eventCount) {
        return UserDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole())
                .status(user.getStatus())
                .createdAt(user.getCreatedAt())
                .eventCount(eventCount)
                .build();
    }
}
