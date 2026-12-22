package edu.icesi.wisecuy.repository;

import edu.icesi.wisecuy.model.Pregunta;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PreguntaRepository extends JpaRepository<Pregunta, Long> {
    List<Pregunta> findByTemaIdOrderByIdAsc(Long temaId);
}
