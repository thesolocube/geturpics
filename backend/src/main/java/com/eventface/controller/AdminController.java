package com.eventface.controller;

import com.eventface.dto.AdminStatsDto;
import com.eventface.dto.UserDto;
import com.eventface.entity.UserStatus;
import com.eventface.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/photographers")
    public ResponseEntity<List<UserDto>> listPhotographers(
            @RequestParam(value = "status", required = false) UserStatus status
    ) {
        return ResponseEntity.ok(adminService.listPhotographers(status));
    }

    @GetMapping("/stats")
    public ResponseEntity<AdminStatsDto> getStats() {
        return ResponseEntity.ok(adminService.getStats());
    }

    @PostMapping("/photographers/{id}/approve")
    public ResponseEntity<UserDto> approvePhotographer(@PathVariable("id") UUID id) {
        return ResponseEntity.ok(adminService.updatePhotographerStatus(id, UserStatus.APPROVED));
    }

    @PostMapping("/photographers/{id}/reject")
    public ResponseEntity<UserDto> rejectPhotographer(@PathVariable("id") UUID id) {
        return ResponseEntity.ok(adminService.updatePhotographerStatus(id, UserStatus.REJECTED));
    }
}
