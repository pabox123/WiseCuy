package edu.icesi.wisecuy.dto;

import jakarta.validation.constraints.Min;

public record ConversionRequest(@Min(200) long cuypoints) {}
