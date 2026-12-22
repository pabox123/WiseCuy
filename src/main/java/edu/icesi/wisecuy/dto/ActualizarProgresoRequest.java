package edu.icesi.wisecuy.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public record ActualizarProgresoRequest(@Min(0) @Max(100) int porcentaje) {}
