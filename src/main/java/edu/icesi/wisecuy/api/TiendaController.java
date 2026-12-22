package edu.icesi.wisecuy.api;

import edu.icesi.wisecuy.dto.*;
import edu.icesi.wisecuy.service.TiendaService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tienda")
public class TiendaController {
    private final TiendaService service;
    public TiendaController(TiendaService service) { this.service = service; }

    @GetMapping("/avatares")
    public List<AvatarDto> avatares(Authentication authentication) { return service.listar(authentication.getName()); }

    @PostMapping("/comprar")
    public AvatarDto comprar(@RequestBody PurchaseDto request, Authentication authentication) {
        return service.comprar(authentication.getName(), request.avatarId());
    }

    @PostMapping("/conversion")
    public ConversionDto convertir(@Valid @RequestBody ConversionRequest request) {
        return service.convertir(request.cuypoints());
    }

    @PostMapping("/pagos")
    public SolicitudPagoDto solicitarPago(@Valid @RequestBody ConversionRequest request,
                                          Authentication authentication) {
        return service.solicitarPago(authentication.getName(), request.cuypoints());
    }

    @GetMapping("/pagos")
    public List<SolicitudPagoDto> solicitudesPago(Authentication authentication) {
        return service.solicitudesPago(authentication.getName());
    }
}
