package edu.icesi.wisecuy.repository;

import edu.icesi.wisecuy.model.Ficha;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FichaRepository extends JpaRepository<Ficha, Long> {
    List<Ficha> findByTemaIdOrderByIdAsc(Long temaId);
}
