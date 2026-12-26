package com.example.demo.organization.controller;

import java.util.UUID;

import com.example.demo.organization.dto.OrganizationAccessResponse;
import com.example.demo.organization.service.OrganizationAccessService;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class OrganizationAccessController {

    private final OrganizationAccessService accessService;

    public OrganizationAccessController(OrganizationAccessService accessService) {
        this.accessService = accessService;
    }

    @GetMapping("/api/v1/organizations/{organizationId}/context")
    public OrganizationAccessResponse getContext(
        @AuthenticationPrincipal Jwt jwt,
        @PathVariable("organizationId") UUID organizationId
    ) {
        if (jwt == null || jwt.getSubject() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }

        UUID userId;
        try {
            userId = UUID.fromString(jwt.getSubject());
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }

        return accessService.getContext(userId, organizationId);
    }
}
