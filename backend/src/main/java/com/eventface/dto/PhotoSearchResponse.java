package com.eventface.dto;

import java.util.List;
import java.util.UUID;

public record PhotoSearchResponse(UUID searchId, List<PhotoSearchResultDto> results) {
}
