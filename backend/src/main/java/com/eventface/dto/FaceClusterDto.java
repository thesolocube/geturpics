package com.eventface.dto;

import java.util.List;
import java.util.UUID;

public record FaceClusterDto(
        UUID id,
        String name,
        String representativeThumbnailUrl,
        int photoCount,
        List<UUID> photoIds
) {
}
