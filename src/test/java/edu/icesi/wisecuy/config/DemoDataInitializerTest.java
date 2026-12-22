package edu.icesi.wisecuy.config;

import static org.assertj.core.api.Assertions.assertThat;

import edu.icesi.wisecuy.model.Role;
import edu.icesi.wisecuy.repository.AvatarRepository;
import edu.icesi.wisecuy.repository.FichaRepository;
import edu.icesi.wisecuy.repository.PreguntaRepository;
import edu.icesi.wisecuy.repository.TemaRepository;
import edu.icesi.wisecuy.repository.UnidadRepository;
import edu.icesi.wisecuy.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:wisecuy-demo;DB_CLOSE_DELAY=-1",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop"
})
@ActiveProfiles("dev")
class DemoDataInitializerTest {
    @Autowired UserRepository users;
    @Autowired UnidadRepository unidades;
    @Autowired TemaRepository temas;
    @Autowired PreguntaRepository preguntas;
    @Autowired FichaRepository fichas;
    @Autowired AvatarRepository avatars;

    @Test
    void createsLocalSchemaAndDemoContent() {
        assertThat(users.findByUsername("demo")).isPresent();
        assertThat(users.findByUsername("profesor").orElseThrow().getRole()).isEqualTo(Role.PROFESOR);
        assertThat(users.findByUsername("admin").orElseThrow().getRole()).isEqualTo(Role.ADMIN);
        assertThat(unidades.count()).isEqualTo(4);
        assertThat(temas.count()).isEqualTo(16);
        assertThat(preguntas.count()).isEqualTo(32);
        assertThat(fichas.count()).isEqualTo(32);
        assertThat(avatars.count()).isEqualTo(8);
    }
}
