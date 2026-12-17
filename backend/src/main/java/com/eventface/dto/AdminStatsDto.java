package com.eventface.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminStatsDto {
    private long pendingCount;
    private long approvedCount;
    private long rejectedCount;
    private long totalCount;
}
