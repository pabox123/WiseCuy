package edu.icesi.wisecuy.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegistrationRequest(
        @NotBlank
        @Size(min = 3, max = 32)
        @Pattern(regexp = "[A-Za-z0-9._-]+")
        String username,
        @NotBlank
        @Size(min = 2, max = 80)
        String displayName,
        @NotBlank
        @Size(min = 8, max = 64)
        String password) {}
