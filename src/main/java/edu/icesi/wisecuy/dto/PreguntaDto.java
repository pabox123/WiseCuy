package edu.icesi.wisecuy.dto;

import java.util.List;

public record PreguntaDto(Long id, String enunciado, List<OpcionDto> opciones) {}
