package edu.icesi.wisecuy.model;

import jakarta.persistence.*;

@Entity
public class Unidad {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String nombre;
    @Column(length = 1000)
    private String descripcion;
    @Column(nullable = false)
    private int orden;

    protected Unidad() {}
    public Unidad(String nombre, String descripcion, int orden) {
        this.nombre = nombre; this.descripcion = descripcion; this.orden = orden;
    }
    public Long getId() { return id; }
    public String getNombre() { return nombre; }
    public String getDescripcion() { return descripcion; }
    public int getOrden() { return orden; }
}
