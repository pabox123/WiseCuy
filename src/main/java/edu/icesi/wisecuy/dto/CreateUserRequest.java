package edu.icesi.wisecuy.dto;

import edu.icesi.wisecuy.model.Role;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

public record CreateUserRequest(@Valid @NotNull RegistrationRequest account, @NotNull Role role) {}
