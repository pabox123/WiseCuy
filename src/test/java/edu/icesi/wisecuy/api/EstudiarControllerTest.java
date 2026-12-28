package edu.icesi.wisecuy.api;

import edu.icesi.wisecuy.dto.*;
import edu.icesi.wisecuy.model.*;
import edu.icesi.wisecuy.repository.UserRepository;
import edu.icesi.wisecuy.service.EstudiarService;
import edu.icesi.wisecuy.service.TiendaService;
import jakarta.servlet.http.HttpSession;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;
import org.springframework.test.web.servlet.result.MockMvcResultMatchers;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:wisecuy;DB_CLOSE_DELAY=-1",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop"
})
class EstudiarControllerTest {
    @Autowired MockMvc mvc;
    @Autowired UserRepository users;
    @Autowired PasswordEncoder passwordEncoder;

    @org.springframework.test.context.junit.jupiter.SpringJUnitConfig(edu.icesi.wisecuy.WisecuyApplication.class)
    @MockBean EstudiarService estudiarService;
    @MockBean TiendaService tiendaService;

    @Test
    void bloqueaApiSinSesion() throws Exception {
        mvc.perform(get("/api/estudiar/unidades"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void csrfEndpointProvidesTokenForSessionRequests() throws Exception {
        mvc.perform(get("/api/auth/csrf"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.headerName").value("X-XSRF-TOKEN"))
                .andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    void actuatorInfoIsExposed() throws Exception {
        mvc.perform(get("/actuator/info"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.app.name").value("WiseCuy"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void renderizaTodasLasPantallasThymeleaf() throws Exception {
        for (String ruta : List.of(
                "/", "/login", "/registro", "/admin", "/estudiar", "/estudiar/unidad", "/estudiar/cuestionario",
                "/estudiar/cuestionario/correcto", "/estudiar/cuestionario/incorrecto",
                "/estudiar/fichas", "/estudiar/fichas/respuesta", "/jugar/ia",
                "/jugar/ia/correcto", "/jugar/ia/incorrecto", "/jugar/online",
                "/ranking", "/tienda", "/tienda/avatar", "/tienda/convertir", "/tienda/pago")) {
            mvc.perform(get(ruta))
                    .andExpect(status().isOk())
                    .andExpect(content().contentType("text/html;charset=UTF-8"));
        }
    }

    @Test
    void corsAllowsConfiguredLocalOriginWithSessionCredentials() throws Exception {
        mvc.perform(options("/api/estudiar/unidades")
                        .header("Origin", "http://localhost:3000")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Credentials", "true"));
    }

    @Test
    @WithMockUser(roles = "ESTUDIANTE")
    void entregaUnidadesAlEstudianteAutenticado() throws Exception {
        when(estudiarService.unidades()).thenReturn(List.of(new UnidadDto(1L, "Fundamentos", "Inicio", 1)));

        mvc.perform(get("/api/estudiar/unidades"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nombre").value("Fundamentos"))
                .andExpect(jsonPath("$[0].orden").value(1));
    }

    @Test
    @WithMockUser(roles = "ESTUDIANTE")
    void entregaFichasDeEstudio() throws Exception {
        when(estudiarService.fichas(4L)).thenReturn(List.of(new FichaDto(1L, "Frente", "Reverso")));

        mvc.perform(get("/api/estudiar/temas/4/fichas"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].frente").value("Frente"));
    }

    @Test
    @WithMockUser(roles = "ESTUDIANTE")
    void actualizaProgresoConValidacion() throws Exception {
        when(estudiarService.actualizarProgreso("user", 4L, 75))
                .thenReturn(new ProgresoDto(4L, "Tema", 75, Instant.parse("2026-12-21T00:00:00Z")));

        mvc.perform(put("/api/estudiar/temas/4/progreso").with(csrf())
                        .contentType("application/json").content("{\"porcentaje\":75}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.porcentaje").value(75));
        mvc.perform(put("/api/estudiar/temas/4/progreso").with(csrf())
                        .contentType("application/json").content("{\"porcentaje\":101}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = "ESTUDIANTE")
    void consultaProgresoDelUsuario() throws Exception {
        when(estudiarService.progreso("user"))
                .thenReturn(List.of(new ProgresoDto(4L, "Tema", 50, Instant.parse("2026-12-21T00:00:00Z"))));

        mvc.perform(get("/api/estudiar/progreso"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].porcentaje").value(50));
    }

    @Test
    @WithMockUser(roles = "ESTUDIANTE")
    void conversionYSolicitudDePagoUsanRespuestaTipada() throws Exception {
        when(tiendaService.convertir(400)).thenReturn(new ConversionDto(400, 2, 200));
        when(tiendaService.solicitarPago("user", 400)).thenReturn(
                new SolicitudPagoDto(9L, 400, 2, PaymentStatus.PENDING, Instant.parse("2026-12-21T00:00:00Z")));

        mvc.perform(post("/api/tienda/conversion").with(csrf())
                        .contentType("application/json").content("{\"cuypoints\":400}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.puntosColombia").value(2));
        mvc.perform(post("/api/tienda/pagos").with(csrf())
                        .contentType("application/json").content("{\"cuypoints\":400}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("PENDING"));
    }

    @Test
    void loginCreaSesionUsableEnSolicitudesSiguientes() throws Exception {
        users.save(new User("student", passwordEncoder.encode("secret"), "Student", Role.ESTUDIANTE));
        MvcResult login = mvc.perform(post("/api/auth/login")
                        .with(csrf())
                        .contentType("application/json")
                        .content("{\"username\":\"student\",\"password\":\"secret\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("student"))
                .andReturn();
        HttpSession session = (HttpSession) login.getRequest().getSession(false);

        mvc.perform(get("/api/auth/me").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("ESTUDIANTE"));
    }

    @Test
    @WithMockUser(roles = "ESTUDIANTE")
    void estudianteNoPuedeConsultarRankingNiAdministrarUsuarios() throws Exception {
        mvc.perform(get("/api/ranking")).andExpect(status().isForbidden());
        mvc.perform(get("/api/admin/users")).andExpect(status().isForbidden());
        mvc.perform(get("/ranking")).andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "PROFESOR")
    void profesorNoPuedeAdministrarUsuarios() throws Exception {
        mvc.perform(get("/api/admin/users")).andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void adminPuedeConsultarRankingYAdministrarUsuarios() throws Exception {
        mvc.perform(get("/api/ranking")).andExpect(status().isOk());
        mvc.perform(get("/api/admin/users")).andExpect(status().isOk());
    }

    @Test
    @WithMockUser(roles = "ESTUDIANTE")
    void testCuestionarioAcceso() throws Exception {
        mvc.perform(get("/estudiar/cuestionario"))
                .andExpect(status().isOk())
                .andExpect(content().contentType("text/html;charset=UTF-8"));
    }

    @Test
    @WithMockUser(roles = "ESTUDIANTE")
    void testRankingAccesoHtml() throws Exception {
        mvc.perform(get("/ranking"))
                .andExpect(status().isOk())
                .andExpect(content().contentType("text/html;charset=UTF-8"));
    }

    @Test
    @WithMockUser(roles = "ESTUDIANTE")
    void testLoginConCredencialesInvalidas() throws Exception {
        mvc.perform(post("/api/auth/login")
                        .with(csrf())
                        .contentType("application/json")
                        .content("{\"username\":\"wrong\",\"password\":\"wrong\"}"))
                .andExpect(status().isUnauthorized());
    }
}