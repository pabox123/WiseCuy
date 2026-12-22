package edu.icesi.wisecuy.model;

import jakarta.persistence.*;

@Entity
public class Pregunta {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 2000)
    private String enunciado;
    @Column(length = 2000)
    private String explicacion;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private Tema tema;

    protected Pregunta() {}
    public Pregunta(String enunciado, String explicacion, Tema tema) {
        this.enunciado = enunciado; this.explicacion = explicacion; this.tema = tema;
    }
    public Long getId() { return id; }
    public String getEnunciado() { return enunciado; }
    public String getExplicacion() { return explicacion; }
    public Tema getTema() { return tema; }
}
