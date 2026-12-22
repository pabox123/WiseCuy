package edu.icesi.wisecuy.service;

import edu.icesi.wisecuy.model.*;
import edu.icesi.wisecuy.repository.*;
import java.time.Duration;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.redis.core.ListOperations;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class JugarServiceTest {
    @Mock OpcionRepository opciones;
    @Mock PreguntaRepository preguntas;
    @Mock UserRepository users;
    @Mock CuypointsTransactionRepository transactions;
    @Mock RankingEntryRepository rankings;
    @Mock StringRedisTemplate redis;
    @InjectMocks JugarService service;

    @Test
    void correctaSumaCuypointsYRegistraMovimiento() {
        User user = new User("cuy", "hash", "Cuy", Role.ESTUDIANTE);
        Pregunta pregunta = new Pregunta("2 + 2", "Son cuatro", mock(Tema.class));
        Opcion correcta = new Opcion("4", true, pregunta);
        when(preguntas.findById(1L)).thenReturn(Optional.of(pregunta));
        when(opciones.findByIdAndPreguntaId(2L, 1L)).thenReturn(Optional.of(correcta));
        when(users.findByUsername("cuy")).thenReturn(Optional.of(user));
        when(rankings.findByUserId(null)).thenReturn(Optional.empty());

        var result = service.responder("cuy", 1L, 2L);

        assertThat(result.correcta()).isTrue();
        assertThat(result.cuypoints()).isEqualTo(10);
        assertThat(user.getCuypoints()).isEqualTo(10);
        verify(transactions).save(any(CuypointsTransaction.class));
        verify(rankings).save(any(RankingEntry.class));
    }

    @Test
    void incorrectaNoOtorgaPuntos() {
        Pregunta pregunta = new Pregunta("2 + 2", "Son cuatro", mock(Tema.class));
        when(preguntas.findById(1L)).thenReturn(Optional.of(pregunta));
        when(opciones.findByIdAndPreguntaId(3L, 1L)).thenReturn(Optional.of(new Opcion("5", false, pregunta)));

        var result = service.responder("cuy", 1L, 3L);

        assertThat(result.correcta()).isFalse();
        assertThat(result.cuypoints()).isZero();
        verifyNoInteractions(users, transactions, rankings);
    }

    @Test
    void unUsuarioEnEsperaNoSeDuplicaEnLaCola() {
        @SuppressWarnings("unchecked")
        ValueOperations<String, String> values = mock(ValueOperations.class);
        @SuppressWarnings("unchecked")
        ListOperations<String, String> queue = mock(ListOperations.class);
        when(redis.opsForValue()).thenReturn(values);
        when(redis.opsForList()).thenReturn(queue);
        when(values.get("wisecuy:matchmaking:match:student")).thenReturn(null);
        when(values.setIfAbsent(eq("wisecuy:matchmaking:queued:student"), eq("1"), any(Duration.class)))
                .thenReturn(false);

        var result = service.buscarPartida("student");

        assertThat(result.estado()).isEqualTo("WAITING");
        verify(queue, never()).rightPush(anyString(), anyString());
    }

    @Test
    void ambosJugadoresRecibenElRivalAlConsultarLaCola() {
        @SuppressWarnings("unchecked")
        ValueOperations<String, String> values = mock(ValueOperations.class);
        @SuppressWarnings("unchecked")
        ListOperations<String, String> queue = mock(ListOperations.class);
        when(redis.opsForValue()).thenReturn(values);
        when(redis.opsForList()).thenReturn(queue);
        when(values.get("wisecuy:matchmaking:match:second")).thenReturn(null);
        when(values.setIfAbsent(eq("wisecuy:matchmaking:queued:second"), eq("1"), any(Duration.class)))
                .thenReturn(true);
        when(queue.leftPop("wisecuy:matchmaking:queue")).thenReturn("first");
        when(values.get("wisecuy:matchmaking:queued:first")).thenReturn("1");

        var result = service.buscarPartida("second");

        assertThat(result.estado()).isEqualTo("MATCHED");
        assertThat(result.oponente()).isEqualTo("first");
        verify(values).set("wisecuy:matchmaking:match:first", "second", Duration.ofMinutes(5));
        verify(values).set("wisecuy:matchmaking:match:second", "first", Duration.ofMinutes(5));

        when(values.get("wisecuy:matchmaking:match:first")).thenReturn("second");
        var first = service.buscarPartida("first");

        assertThat(first.estado()).isEqualTo("MATCHED");
        assertThat(first.oponente()).isEqualTo("second");
    }
}
