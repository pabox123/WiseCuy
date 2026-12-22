package edu.icesi.wisecuy.api;

import edu.icesi.wisecuy.dto.*;
import edu.icesi.wisecuy.service.EstudiarService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/estudiar")
public class EstudiarController {
    private final EstudiarService service;
    public EstudiarController(EstudiarService service) { this.service = service; }

    @GetMapping("/unidades")
    public List<UnidadDto> unidades() { return service.unidades(); }

    @GetMapping("/unidades/{unidadId}/temas")
    public List<TemaDto> temas(@PathVariable Long unidadId) { return service.temas(unidadId); }

    @GetMapping("/temas/{temaId}/preguntas")
    public List<PreguntaDto> preguntas(@PathVariable Long temaId) { return service.preguntas(temaId); }

    @GetMapping("/temas/{temaId}/fichas")
    public List<FichaDto> fichas(@PathVariable Long temaId) { return service.fichas(temaId); }

    @GetMapping("/progreso")
    public List<ProgresoDto> progreso(Authentication authentication) {
        return service.progreso(authentication.getName());
    }

    @PutMapping("/temas/{temaId}/progreso")
    public ProgresoDto actualizarProgreso(@PathVariable Long temaId,
                                         @Valid @RequestBody ActualizarProgresoRequest request,
                                         Authentication authentication) {
        return service.actualizarProgreso(authentication.getName(), temaId, request.porcentaje());
    }
}
