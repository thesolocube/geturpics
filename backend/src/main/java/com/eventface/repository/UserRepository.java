package com.eventface.repository;

import com.eventface.entity.User;
import com.eventface.entity.UserStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByRole(String role);

    List<User> findByRoleOrderByCreatedAtDesc(String role);

    List<User> findByRoleAndStatusOrderByCreatedAtDesc(String role, UserStatus status);

    long countByRoleAndStatus(String role, UserStatus status);
}
