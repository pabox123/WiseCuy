package edu.icesi.wisecuy.service;

import edu.icesi.wisecuy.dto.*;
import edu.icesi.wisecuy.model.*;
import edu.icesi.wisecuy.repository.*;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TiendaService {
    @Value("${wisecuy.tienda.cuypoints-por-punto-colombia}")
    private int cuypointsPorPuntoColombia;
    private final AvatarRepository avatars;
    private final UserAvatarRepository inventory;
    private final UserRepository users;
    private final CuypointsTransactionRepository transactions;
    private final SolicitudPagoRepository solicitudesPago;

    public TiendaService(AvatarRepository avatars, UserAvatarRepository inventory,
                         UserRepository users, CuypointsTransactionRepository transactions,
                         SolicitudPagoRepository solicitudesPago) {
        this.avatars = avatars; this.inventory = inventory; this.users = users;
        this.transactions = transactions; this.solicitudesPago = solicitudesPago;
    }

    public List<AvatarDto> listar(String username) {
        User user = getUser(username);
        return avatars.findAll().stream().map(a -> new AvatarDto(a.getId(), a.getNombre(), a.getImageUrl(),
                a.getPrecio(), inventory.existsByUserIdAndAvatarId(user.getId(), a.getId()))).toList();
    }

    @Transactional
    public AvatarDto comprar(String username, Long avatarId) {
        User user = getUser(username);
        Avatar avatar = avatars.findById(avatarId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Avatar no encontrado"));
        if (inventory.existsByUserIdAndAvatarId(user.getId(), avatarId))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Avatar ya adquirido");
        if (user.getCuypoints() < avatar.getPrecio())
            throw new ResponseStatusException(HttpStatus.PAYMENT_REQUIRED, "Cuypoints insuficientes");
        user.setCuypoints(user.getCuypoints() - avatar.getPrecio());
        inventory.save(new UserAvatar(user, avatar));
        transactions.save(new CuypointsTransaction(user, -avatar.getPrecio(), "Compra de avatar: " + avatar.getNombre()));
        return new AvatarDto(avatar.getId(), avatar.getNombre(), avatar.getImageUrl(), avatar.getPrecio(), true);
    }

    public ConversionDto convertir(long cuypoints) {
        validarConversion(cuypoints);
        return new ConversionDto(cuypoints, cuypoints / cuypointsPorPuntoColombia,
                cuypointsPorPuntoColombia);
    }

    @Transactional
    public SolicitudPagoDto solicitarPago(String username, long cuypoints) {
        ConversionDto conversion = convertir(cuypoints);
        User user = getUser(username);
        long pendientes = solicitudesPago.sumPendingCuypoints(username, PaymentStatus.PENDING);
        if (cuypoints > user.getCuypoints() - pendientes)
            throw new ResponseStatusException(HttpStatus.PAYMENT_REQUIRED, "Cuypoints disponibles insuficientes");
        SolicitudPago solicitud = solicitudesPago.save(
                new SolicitudPago(user, conversion.cuypoints(), conversion.puntosColombia()));
        return pagoDto(solicitud);
    }

    public List<SolicitudPagoDto> solicitudesPago(String username) {
        getUser(username);
        return solicitudesPago.findByUserUsernameOrderByCreadoEnDesc(username).stream()
                .map(this::pagoDto).toList();
    }

    private void validarConversion(long cuypoints) {
        if (cuypoints < cuypointsPorPuntoColombia ||
                cuypoints % cuypointsPorPuntoColombia != 0)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Los CuyPoints deben ser un múltiplo de " + cuypointsPorPuntoColombia);
    }

    private SolicitudPagoDto pagoDto(SolicitudPago solicitud) {
        return new SolicitudPagoDto(solicitud.getId(), solicitud.getCuypoints(), solicitud.getPuntosColombia(),
                solicitud.getEstado(), solicitud.getCreadoEn());
    }

    private User getUser(String username) {
        return users.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
    }
}
