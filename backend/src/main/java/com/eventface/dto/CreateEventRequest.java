package com.eventface.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.LocalDate;
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateEventRequest {

<<<<<<< HEAD
=======
    private UUID photographerId;

>>>>>>> 57d6ade (feat: add admin dashboard and photographer auth/authorization)
    @NotBlank(message = "Le titre de l'événement est obligatoire")
    @Size(max = 150, message = "Le titre ne doit pas dépasser 150 caractères")
    private String title;

    private String description;

    private com.eventface.entity.ClientAccessMode clientAccessMode =
            com.eventface.entity.ClientAccessMode.ALL_PHOTOS;

    @NotNull(message = "La date de l'événement est obligatoire")
    private LocalDate eventDate;
}
