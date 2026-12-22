package edu.icesi.wisecuy.repository;

import edu.icesi.wisecuy.model.Tema;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TemaRepository extends JpaRepository<Tema, Long> {
    List<Tema> findByUnidadIdOrderByOrdenAsc(Long unidadId);
}
