package edu.icesi.wisecuy.repository;

import edu.icesi.wisecuy.model.Opcion;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OpcionRepository extends JpaRepository<Opcion, Long> {
    List<Opcion> findByPreguntaId(Long preguntaId);
    Optional<Opcion> findByIdAndPreguntaId(Long id, Long preguntaId);
}
