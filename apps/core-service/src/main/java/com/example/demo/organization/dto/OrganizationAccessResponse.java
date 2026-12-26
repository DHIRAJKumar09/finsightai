package com.example.demo.organization.dto;

import java.util.List;
import java.util.UUID;

public record OrganizationAccessResponse(
    UUID organizationId,
    String organizationName,
    String currency,
    String role,
    List<String> permissions
) {}
