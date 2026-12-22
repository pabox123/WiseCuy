package edu.icesi.wisecuy.service;

import edu.icesi.wisecuy.model.*;
import edu.icesi.wisecuy.repository.*;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TiendaServiceTest {
    @Mock AvatarRepository avatars;
    @Mock UserAvatarRepository inventory;
    @Mock UserRepository users;
    @Mock CuypointsTransactionRepository transactions;
    @Mock SolicitudPagoRepository solicitudesPago;
    @InjectMocks TiendaService service;

    @Test
    void convierteDoscientosCuyPointsEnUnPuntoColombia() {
        var result = service.convertir(200);

        assertThat(result.puntosColombia()).isEqualTo(1);
        assertThat(result.cuypointsPorPunto()).isEqualTo(200);
    }

    @Test
    void persistePagoPendienteSinDescontarPuntosNiRegistrarTransaccion() {
        User user = new User("cuy", "hash", "Cuy", Role.ESTUDIANTE);
        user.setCuypoints(600);
        when(users.findByUsername("cuy")).thenReturn(Optional.of(user));
        when(solicitudesPago.sumPendingCuypoints("cuy", PaymentStatus.PENDING)).thenReturn(0L);
        when(solicitudesPago.save(any(SolicitudPago.class))).thenAnswer(invocation -> invocation.getArgument(0));

        var result = service.solicitarPago("cuy", 400);

        assertThat(result.cuypoints()).isEqualTo(400);
        assertThat(result.puntosColombia()).isEqualTo(2);
        assertThat(result.estado()).isEqualTo(PaymentStatus.PENDING);
        assertThat(user.getCuypoints()).isEqualTo(600);
        verify(solicitudesPago).save(any(SolicitudPago.class));
        verify(transactions, never()).save(any());
        verify(users, never()).save(any());
    }

    @Test
    void rechazaConversionQueNoSeaMultiploDeDoscientos() {
        assertThatThrownBy(() -> service.convertir(201))
                .isInstanceOf(ResponseStatusException.class);
        verifyNoInteractions(solicitudesPago, transactions, users);
    }
}
