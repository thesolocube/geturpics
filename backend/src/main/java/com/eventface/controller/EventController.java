package com.eventface.controller;

import com.eventface.dto.CreateEventRequest;
import com.eventface.dto.EventResponse;
import com.eventface.dto.UpdateAccessModeRequest;
import com.eventface.security.AuthPrincipal;
import com.eventface.service.EventService;
import com.eventface.service.FaceClusterService;
import com.eventface.dto.FaceClusterDto;
import com.eventface.dto.NameFaceClusterRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

@RestController
@RequestMapping("/api/v1/events")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class EventController {

    private final EventService eventService;
    private final FaceClusterService faceClusterService;

    /**
     * Crée un nouvel événement et génère un code invité unique.
     * POST /api/v1/events
     */
    @PostMapping
    public ResponseEntity<EventResponse> createEvent(
            @AuthenticationPrincipal AuthPrincipal principal,
            @Valid @RequestBody CreateEventRequest request) {
        EventResponse response = eventService.createEvent(principal.id(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Liste les événements du photographe connecté.
     * GET /api/v1/events/my
     */
    @GetMapping("/my")
    public ResponseEntity<java.util.List<EventResponse>> getMyEvents(
            @AuthenticationPrincipal AuthPrincipal principal) {
        return ResponseEntity.ok(eventService.getAllEvents(principal.id()));
    }

    /**
     * Liste tous les événements (pour le dashboard du photographe).
     * GET /api/v1/events
     */
    @GetMapping
    public ResponseEntity<java.util.List<EventResponse>> getAllEvents(
            @AuthenticationPrincipal AuthPrincipal principal) {
        return ResponseEntity.ok(eventService.getAllEvents(principal.id()));
    }

    /**
     * Récupère les détails d'un événement par son UUID.
     * GET /api/v1/events/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<EventResponse> getEventById(
            @PathVariable("id") java.util.UUID id,
            @AuthenticationPrincipal AuthPrincipal principal) {
        return ResponseEntity.ok(eventService.getEventById(id, principal.id()));
    }

    @PatchMapping("/{id}/access-mode")
    public ResponseEntity<EventResponse> updateAccessMode(
            @PathVariable("id") java.util.UUID id,
            @AuthenticationPrincipal AuthPrincipal principal,
            @Valid @RequestBody UpdateAccessModeRequest request) {
        return ResponseEntity.ok(eventService.updateAccessMode(id, principal.id(), request.getClientAccessMode()));
    }

    @GetMapping("/{id}/faces/clusters")
    public ResponseEntity<java.util.List<FaceClusterDto>> getFaceClusters(
            @PathVariable("id") java.util.UUID id,
            @AuthenticationPrincipal AuthPrincipal principal) {
        return ResponseEntity.ok(faceClusterService.listClusters(id, principal.id()));
    }

    @PatchMapping("/{id}/faces/clusters/{clusterId}")
    public ResponseEntity<Void> renameFaceCluster(
            @PathVariable("id") java.util.UUID id,
            @PathVariable java.util.UUID clusterId,
            @AuthenticationPrincipal AuthPrincipal principal,
            @Valid @RequestBody NameFaceClusterRequest request) {
        faceClusterService.renameCluster(id, principal.id(), clusterId, request.getName());
        return ResponseEntity.noContent().build();
    }

    /**
     * Valide et récupère un événement à partir de son code d'accès invité (ex: GALA26).
     * GET /api/v1/events/access?code=...
     */
    @GetMapping("/access")
    public ResponseEntity<EventResponse> getEventByAccessCode(@RequestParam("code") String code) {
        EventResponse response = eventService.getEventByAccessCode(code);
        return ResponseEntity.ok(response);
    }
}
