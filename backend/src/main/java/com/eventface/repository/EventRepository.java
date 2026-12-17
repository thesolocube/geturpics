package com.eventface.repository;

import com.eventface.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.List;
import java.util.UUID;

@Repository
public interface EventRepository extends JpaRepository<Event, UUID> {

    Optional<Event> findByAccessCode(String accessCode);

    boolean existsByAccessCode(String accessCode);
<<<<<<< HEAD
    List<Event> findByPhotographerIdOrderByCreatedAtDesc(UUID photographerId);
=======

    List<Event> findByPhotographerIdOrderByCreatedAtDesc(UUID photographerId);

    long countByPhotographerId(UUID photographerId);
>>>>>>> 57d6ade (feat: add admin dashboard and photographer auth/authorization)
}
