package edu.icesi.wisecuy.model;

import jakarta.persistence.*;

@Entity
public class Avatar {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String nombre;
    @Column(nullable = false)
    private String imageUrl;
    @Column(nullable = false)
    private long precio;

    protected Avatar() {}
    public Avatar(String nombre, String imageUrl, long precio) {
        this.nombre = nombre; this.imageUrl = imageUrl; this.precio = precio;
    }
    public Long getId() { return id; }
    public String getNombre() { return nombre; }
    public String getImageUrl() { return imageUrl; }
    public long getPrecio() { return precio; }
}
