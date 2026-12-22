package edu.icesi.wisecuy.service;

import edu.icesi.wisecuy.dto.*;
import edu.icesi.wisecuy.model.ProgresoEstudio;
import edu.icesi.wisecuy.model.Tema;
import edu.icesi.wisecuy.model.User;
import edu.icesi.wisecuy.repository.*;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class EstudiarService {
    private final UnidadRepository unidades;
    private final TemaRepository temas;
    private final PreguntaRepository preguntas;
    private final OpcionRepository opciones;
    private final FichaRepository fichas;
    private final ProgresoEstudioRepository progresos;
    private final UserRepository users;

    public EstudiarService(UnidadRepository unidades, TemaRepository temas,
                           PreguntaRepository preguntas, OpcionRepository opciones, FichaRepository fichas,
                           ProgresoEstudioRepository progresos, UserRepository users) {
        this.unidades = unidades; this.temas = temas; this.preguntas = preguntas; this.opciones = opciones;
        this.fichas = fichas; this.progresos = progresos; this.users = users;
    }

    public List<UnidadDto> unidades() {
        return unidades.findAllByOrderByOrdenAsc().stream()
                .map(u -> new UnidadDto(u.getId(), u.getNombre(), u.getDescripcion(), u.getOrden())).toList();
    }

    public List<TemaDto> temas(Long unidadId) {
        if (!unidades.existsById(unidadId)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Unidad no encontrada");
        return temas.findByUnidadIdOrderByOrdenAsc(unidadId).stream()
                .map(t -> new TemaDto(t.getId(), t.getNombre(), t.getOrden())).toList();
    }

    public List<PreguntaDto> preguntas(Long temaId) {
        if (!temas.existsById(temaId)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Tema no encontrado");
        return preguntas.findByTemaIdOrderByIdAsc(temaId).stream().map(p ->
                new PreguntaDto(p.getId(), p.getEnunciado(), opciones.findByPreguntaId(p.getId()).stream()
                        .map(o -> new OpcionDto(o.getId(), o.getTexto())).toList())).toList();
    }

    public List<FichaDto> fichas(Long temaId) {
        if (!temas.existsById(temaId)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Tema no encontrado");
        return fichas.findByTemaIdOrderByIdAsc(temaId).stream()
                .map(f -> new FichaDto(f.getId(), f.getFrente(), f.getReverso())).toList();
    }

    @Transactional(readOnly = true)
    public List<ProgresoDto> progreso(String username) {
        return progresos.findByUserUsername(username).stream().map(this::progresoDto).toList();
    }

    @Transactional
    public ProgresoDto actualizarProgreso(String username, Long temaId, int porcentaje) {
        if (porcentaje < 0 || porcentaje > 100)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El porcentaje debe estar entre 0 y 100");
        User user = users.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
        Tema tema = temas.findById(temaId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tema no encontrado"));
        ProgresoEstudio progreso = progresos.findByUserUsernameAndTemaId(username, temaId)
                .orElseGet(() -> new ProgresoEstudio(user, tema, porcentaje));
        progreso.setPorcentaje(Math.max(progreso.getPorcentaje(), porcentaje));
        return progresoDto(progresos.save(progreso));
    }

    private ProgresoDto progresoDto(ProgresoEstudio progreso) {
        return new ProgresoDto(progreso.getTema().getId(), progreso.getTema().getNombre(),
                progreso.getPorcentaje(), progreso.getActualizadoEn());
    }
}
