package com.example.demo.identity.dto;

import java.util.UUID;

public record RegisterResponse(
    UUID userId,
    UUID organizationId,
    String fullName,
    String email,
    String organizationName,
    String role,
    String status
) {
}
