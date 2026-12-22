package edu.icesi.wisecuy.model;

import jakarta.persistence.*;

@Entity
public class GrupoEstudio {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String nombre;
    public GrupoEstudio() {}
    public GrupoEstudio(String nombre) { this.nombre = nombre; }
    public Long getId() { return id; }
    public String getNombre() { return nombre; }
}
