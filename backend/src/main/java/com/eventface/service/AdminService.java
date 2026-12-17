package com.eventface.service;

import com.eventface.dto.AdminStatsDto;
import com.eventface.dto.UserDto;
import com.eventface.entity.User;
import com.eventface.entity.UserStatus;
import com.eventface.repository.EventRepository;
import com.eventface.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminService {

    private static final String ROLE_PHOTOGRAPHER = "ROLE_PHOTOGRAPHER";

    private final UserRepository userRepository;
    private final EventRepository eventRepository;

    @Transactional(readOnly = true)
    public List<UserDto> listPhotographers(UserStatus status) {
        List<User> users = (status == null)
                ? userRepository.findByRoleOrderByCreatedAtDesc(ROLE_PHOTOGRAPHER)
                : userRepository.findByRoleAndStatusOrderByCreatedAtDesc(ROLE_PHOTOGRAPHER, status);

        return users.stream()
                .map(u -> UserDto.fromEntity(u, eventRepository.countByPhotographerId(u.getId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public AdminStatsDto getStats() {
        long pending = userRepository.countByRoleAndStatus(ROLE_PHOTOGRAPHER, UserStatus.PENDING);
        long approved = userRepository.countByRoleAndStatus(ROLE_PHOTOGRAPHER, UserStatus.APPROVED);
        long rejected = userRepository.countByRoleAndStatus(ROLE_PHOTOGRAPHER, UserStatus.REJECTED);
        return AdminStatsDto.builder()
                .pendingCount(pending)
                .approvedCount(approved)
                .rejectedCount(rejected)
                .totalCount(pending + approved + rejected)
                .build();
    }

    @Transactional
    public UserDto updatePhotographerStatus(UUID photographerId, UserStatus newStatus) {
        User user = userRepository.findById(photographerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Photographe introuvable."));

        if (!ROLE_PHOTOGRAPHER.equals(user.getRole())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cet utilisateur n'est pas un photographe.");
        }

        user.setStatus(newStatus);
        User saved = userRepository.save(user);
        log.info("Statut photographe mis à jour: id={}, email={}, status={}", saved.getId(), saved.getEmail(), newStatus);

        return UserDto.fromEntity(saved, eventRepository.countByPhotographerId(saved.getId()));
    }
}
