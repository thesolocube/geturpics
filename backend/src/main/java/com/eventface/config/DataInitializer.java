package com.eventface.config;

import com.eventface.entity.User;
import com.eventface.entity.UserStatus;
import com.eventface.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email:admin@eventface.com}")
    private String adminEmail;

    @Value("${app.admin.password:admin123}")
    private String adminPassword;

    @Override
    public void run(String... args) {
        if (!userRepository.existsByRole("ROLE_ADMIN")) {
            User admin = User.builder()
                    .email(adminEmail.trim().toLowerCase())
                    .fullName("Administrateur EventFace")
                    .passwordHash(passwordEncoder.encode(adminPassword))
                    .role("ROLE_ADMIN")
                    .status(UserStatus.APPROVED)
                    .build();
            userRepository.save(admin);
            log.info("Compte administrateur par défaut initialisé: {}", admin.getEmail());
        }
    }
}
