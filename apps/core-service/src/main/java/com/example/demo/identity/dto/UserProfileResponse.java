package com.example.demo.identity.dto;

import java.util.List;
import java.util.UUID;

public record UserProfileResponse(
    UUID userId,
    String fullName,
    String email,
    List<OrganizationContext> organizations
) {
    public record OrganizationContext(
        UUID organizationId,
        String organizationName,
        String currency,
        String role
    ) {}
}
