package edu.icesi.wisecuy.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(uniqueConstraints = @UniqueConstraint(name = "uk_progreso_usuario_tema",
        columnNames = {"user_id", "tema_id"}))
public class ProgresoEstudio {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "tema_id", nullable = false)
    private Tema tema;
    @Column(nullable = false)
    private int porcentaje;
    @Column(nullable = false)
    private Instant actualizadoEn = Instant.now();

    protected ProgresoEstudio() {}
    public ProgresoEstudio(User user, Tema tema, int porcentaje) {
        this.user = user; this.tema = tema; this.porcentaje = porcentaje;
    }
    @PreUpdate
    @PrePersist
    private void actualizarMarcaTiempo() { actualizadoEn = Instant.now(); }
    public Long getId() { return id; }
    public User getUser() { return user; }
    public Tema getTema() { return tema; }
    public int getPorcentaje() { return porcentaje; }
    public Instant getActualizadoEn() { return actualizadoEn; }
    public void setPorcentaje(int porcentaje) { this.porcentaje = porcentaje; }
}
