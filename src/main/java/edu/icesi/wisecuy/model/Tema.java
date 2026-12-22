package edu.icesi.wisecuy.model;

import jakarta.persistence.*;

@Entity
public class Tema {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String nombre;
    @Column(nullable = false)
    private int orden;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private Unidad unidad;

    protected Tema() {}
    public Tema(String nombre, int orden, Unidad unidad) {
        this.nombre = nombre; this.orden = orden; this.unidad = unidad;
    }
    public Long getId() { return id; }
    public String getNombre() { return nombre; }
    public int getOrden() { return orden; }
    public Unidad getUnidad() { return unidad; }
}
