package edu.icesi.wisecuy.dto;

import java.time.Instant;

public record ProgresoDto(Long temaId, String tema, int porcentaje, Instant actualizadoEn) {}
