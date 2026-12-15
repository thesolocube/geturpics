package com.eventface.dto;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class NameFaceClusterRequest {
    @Size(max = 100)
    private String name;
}
