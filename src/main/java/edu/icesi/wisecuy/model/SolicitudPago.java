package edu.icesi.wisecuy.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
public class SolicitudPago {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private User user;
    @Column(nullable = false)
    private long cuypoints;
    @Column(nullable = false)
    private long puntosColombia;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentStatus estado = PaymentStatus.PENDING;
    @Column(nullable = false)
    private Instant creadoEn = Instant.now();

    protected SolicitudPago() {}
    public SolicitudPago(User user, long cuypoints, long puntosColombia) {
        this.user = user; this.cuypoints = cuypoints; this.puntosColombia = puntosColombia;
    }
    public Long getId() { return id; }
    public User getUser() { return user; }
    public long getCuypoints() { return cuypoints; }
    public long getPuntosColombia() { return puntosColombia; }
    public PaymentStatus getEstado() { return estado; }
    public Instant getCreadoEn() { return creadoEn; }
}
