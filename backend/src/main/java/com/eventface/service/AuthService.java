package com.eventface.service;

import com.eventface.dto.AuthResponse;
<<<<<<< HEAD
import com.eventface.dto.AuthRequest;
import com.eventface.dto.PhotographerDto;
import com.eventface.entity.User;
import com.eventface.repository.UserRepository;
import com.eventface.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
=======
import com.eventface.dto.LoginRequest;
import com.eventface.dto.RegisterRequest;
import com.eventface.dto.UserDto;
import com.eventface.entity.User;
import com.eventface.entity.UserStatus;
import com.eventface.repository.UserRepository;
import com.eventface.security.PasswordHasher;
import com.eventface.security.TokenService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
>>>>>>> 57d6ade (feat: add admin dashboard and photographer auth/authorization)
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

<<<<<<< HEAD
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse register(AuthRequest request) {
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cette adresse e-mail est déjà utilisée.");
        }
        User user = User.builder()
                .email(email)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role("ROLE_PHOTOGRAPHER")
                .build();
        user = userRepository.save(user);
        return new AuthResponse(jwtService.issuePhotographerToken(user), PhotographerDto.from(user));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(AuthRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.getEmail().trim())
                .filter(candidate -> passwordEncoder.matches(request.getPassword(), candidate.getPasswordHash()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "E-mail ou mot de passe incorrect."));
        return new AuthResponse(jwtService.issuePhotographerToken(user), PhotographerDto.from(user));
    }

    @Transactional(readOnly = true)
    public PhotographerDto getPhotographer(UUID id) {
        return PhotographerDto.from(userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session invalide.")));
=======
@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordHasher passwordHasher;
    private final TokenService tokenService;

    @Transactional
    public AuthResponse registerPhotographer(RegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Un compte existe déjà avec cet email.");
        }

        User user = User.builder()
                .email(normalizedEmail)
                .fullName(request.getFullName().trim())
                .passwordHash(passwordHasher.hash(request.getPassword()))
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
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email ou mot de passe incorrect."));

        if (!passwordHasher.matches(request.getPassword(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email ou mot de passe incorrect.");
        }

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

        String token = tokenService.generateToken(user);
        log.info("Connexion réussie: email={}, role={}", user.getEmail(), user.getRole());

        return AuthResponse.builder()
                .token(token)
                .user(UserDto.fromEntity(user))
                .message("Connexion réussie.")
                .build();
>>>>>>> 57d6ade (feat: add admin dashboard and photographer auth/authorization)
    }
}
