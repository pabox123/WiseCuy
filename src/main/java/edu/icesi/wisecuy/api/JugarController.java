package edu.icesi.wisecuy.api;

import edu.icesi.wisecuy.dto.*;
import edu.icesi.wisecuy.service.JugarService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/jugar")
public class JugarController {
    private final JugarService service;
    public JugarController(JugarService service) { this.service = service; }

    @PostMapping("/responder")
    public AnswerResultDto responder(@RequestBody AnswerRequest request, Authentication authentication) {
        return service.responder(authentication.getName(), request.preguntaId(), request.opcionId());
    }

    @PostMapping("/online")
    public MatchmakingDto buscarPartida(Authentication authentication) {
        return service.buscarPartida(authentication.getName());
    }
}
