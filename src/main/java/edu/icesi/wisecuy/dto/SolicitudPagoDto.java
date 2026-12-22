package edu.icesi.wisecuy.dto;

import edu.icesi.wisecuy.model.PaymentStatus;
import java.time.Instant;

public record SolicitudPagoDto(Long id, long cuypoints, long puntosColombia,
                               PaymentStatus estado, Instant creadoEn) {}
