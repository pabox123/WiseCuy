package edu.icesi.wisecuy.model;

import jakarta.persistence.*;

@Entity
public class Opcion {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 1000)
    private String texto;
    @Column(nullable = false)
    private boolean correcta;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private Pregunta pregunta;

    protected Opcion() {}
    public Opcion(String texto, boolean correcta, Pregunta pregunta) {
        this.texto = texto; this.correcta = correcta; this.pregunta = pregunta;
    }
    public Long getId() { return id; }
    public String getTexto() { return texto; }
    public boolean isCorrecta() { return correcta; }
    public Pregunta getPregunta() { return pregunta; }
}
