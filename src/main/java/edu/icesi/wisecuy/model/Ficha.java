package edu.icesi.wisecuy.model;

import jakarta.persistence.*;

@Entity
public class Ficha {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 1000)
    private String frente;
    @Column(nullable = false, length = 2000)
    private String reverso;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private Tema tema;

    protected Ficha() {}
    public Ficha(String frente, String reverso, Tema tema) {
        this.frente = frente; this.reverso = reverso; this.tema = tema;
    }
    public Long getId() { return id; }
    public String getFrente() { return frente; }
    public String getReverso() { return reverso; }
    public Tema getTema() { return tema; }
}
