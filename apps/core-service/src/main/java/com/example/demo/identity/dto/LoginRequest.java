package com.example.demo.identity.dto;

import jakarta.validation.constraints.*;

public record LoginRequest(

    @NotBlank
    @Email
    @Size(max = 255)
    String email,

    @NotBlank
    @Size(max = 128)
    String password

) {
}
