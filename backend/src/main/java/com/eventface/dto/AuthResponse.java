package com.eventface.dto;

<<<<<<< HEAD
public record AuthResponse(String token, PhotographerDto user) {
=======
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
    private String token;
    private UserDto user;
    private String message;
>>>>>>> 57d6ade (feat: add admin dashboard and photographer auth/authorization)
}
