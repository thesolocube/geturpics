package com.eventface.dto;

import com.eventface.entity.ClientAccessMode;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateAccessModeRequest {
    @NotNull
    private ClientAccessMode clientAccessMode;
}
