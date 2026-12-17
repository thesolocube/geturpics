package com.eventface.service;

import com.eventface.dto.AuthResponse;
import com.eventface.dto.LoginRequest;
import com.eventface.dto.RegisterRequest;
import com.eventface.dto.UserDto;
import com.eventface.entity.User;
import com.eventface.entity.UserStatus;
import com.eventface.repository.UserRepository;
import com.eventface.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse registerPhotographer(RegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Un compte existe déjà avec cet email.");
        }

        User user = User.builder()
                .email(normalizedEmail)
                .fullName(request.getFullName().trim())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role("ROLE_PHOTOGRAPHER")
                .status(UserStatus.PENDING)
                .build();

        User saved = userRepository.save(user);
        log.info("Nouvelle demande photographe enregistrée: id={}, email={}", saved.getId(), saved.getEmail());

        return AuthResponse.builder()
                .user(UserDto.fromEntity(saved))
                .message("Votre demande d'accès photographe a été envoyée. Un administrateur doit valider votre compte avant que vous puissiez vous connecter.")
                .build();
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .filter(candidate -> passwordEncoder.matches(request.getPassword(), candidate.getPasswordHash()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email ou mot de passe incorrect."));

        if (user.getStatus() == UserStatus.PENDING) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Votre compte est en attente de validation par un administrateur."
            );
        }

        if (user.getStatus() == UserStatus.REJECTED) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Votre accès photographe a été refusé ou révoqué par un administrateur."
            );
        }

        String token = jwtService.issuePhotographerToken(user);
        log.info("Connexion réussie: email={}, role={}", user.getEmail(), user.getRole());

        return AuthResponse.builder()
                .token(token)
                .user(UserDto.fromEntity(user))
                .message("Connexion réussie.")
                .build();
    }

    @Transactional(readOnly = true)
    public UserDto getUserById(UUID id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session invalide."));
        return UserDto.fromEntity(user);
    }
}
