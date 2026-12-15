package com.eventface.service;

import com.eventface.dto.AuthResponse;
import com.eventface.dto.AuthRequest;
import com.eventface.dto.PhotographerDto;
import com.eventface.entity.User;
import com.eventface.repository.UserRepository;
import com.eventface.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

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
    }
}
