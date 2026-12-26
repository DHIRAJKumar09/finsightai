package com.example.demo.identity.dto;

public record LoginResponse(
    String accessToken,
    String tokenType,
    long expiresIn
) {
}
