package edu.icesi.wisecuy.service;

import edu.icesi.wisecuy.dto.UnidadDto;
import edu.icesi.wisecuy.model.*;
import edu.icesi.wisecuy.repository.*;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EstudiarServiceTest {
    @Mock UnidadRepository unidades;
    @Mock TemaRepository temas;
    @Mock PreguntaRepository preguntas;
    @Mock OpcionRepository opciones;
    @Mock FichaRepository fichas;
    @Mock ProgresoEstudioRepository progresos;
    @Mock UserRepository users;
    @InjectMocks EstudiarService service;

    @Test
    void listaUnidadesEnOrden() {
        when(unidades.findAllByOrderByOrdenAsc())
                .thenReturn(List.of(new Unidad("Fundamentos", "Introducción", 1)));

        List<UnidadDto> result = service.unidades();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).nombre()).isEqualTo("Fundamentos");
        assertThat(result.get(0).orden()).isEqualTo(1);
    }

    @Test
    void devuelveFichasDelTema() {
        Tema tema = new Tema("Lógica", 1, new Unidad("Fundamentos", "", 1));
        when(temas.existsById(8L)).thenReturn(true);
        when(fichas.findByTemaIdOrderByIdAsc(8L))
                .thenReturn(List.of(new Ficha("Premisa", "Afirmación inicial", tema)));

        var result = service.fichas(8L);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).frente()).isEqualTo("Premisa");
        assertThat(result.get(0).reverso()).isEqualTo("Afirmación inicial");
    }

    @Test
    void actualizaPorcentajeDeProgresoDelUsuario() {
        User user = new User("cuy", "hash", "Cuy", Role.ESTUDIANTE);
        Tema tema = new Tema("Lógica", 1, new Unidad("Fundamentos", "", 1));
        when(users.findByUsername("cuy")).thenReturn(Optional.of(user));
        when(temas.findById(8L)).thenReturn(Optional.of(tema));
        when(progresos.findByUserUsernameAndTemaId("cuy", 8L)).thenReturn(Optional.empty());
        when(progresos.save(any(ProgresoEstudio.class))).thenAnswer(invocation -> invocation.getArgument(0));

        var result = service.actualizarProgreso("cuy", 8L, 75);

        assertThat(result.tema()).isEqualTo("Lógica");
        assertThat(result.porcentaje()).isEqualTo(75);
        verify(progresos).save(any(ProgresoEstudio.class));
    }

    @Test
    void conservaElMejorProgresoRegistrado() {
        User user = new User("cuy", "hash", "Cuy", Role.ESTUDIANTE);
        Tema tema = new Tema("Lógica", 1, new Unidad("Fundamentos", "", 1));
        ProgresoEstudio existing = new ProgresoEstudio(user, tema, 80);
        when(users.findByUsername("cuy")).thenReturn(Optional.of(user));
        when(temas.findById(8L)).thenReturn(Optional.of(tema));
        when(progresos.findByUserUsernameAndTemaId("cuy", 8L)).thenReturn(Optional.of(existing));
        when(progresos.save(existing)).thenReturn(existing);

        var result = service.actualizarProgreso("cuy", 8L, 40);

        assertThat(result.porcentaje()).isEqualTo(80);
    }

    @Test
    void listaProgresoDelUsuario() {
        Tema tema = new Tema("Lógica", 1, new Unidad("Fundamentos", "", 1));
        when(progresos.findByUserUsername("cuy"))
                .thenReturn(List.of(new ProgresoEstudio(
                        new User("cuy", "hash", "Cuy", Role.ESTUDIANTE), tema, 50)));

        var result = service.progreso("cuy");

        assertThat(result).hasSize(1);
        assertThat(result.get(0).tema()).isEqualTo("Lógica");
        assertThat(result.get(0).porcentaje()).isEqualTo(50);
    }
}
