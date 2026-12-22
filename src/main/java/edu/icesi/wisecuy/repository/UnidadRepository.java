package edu.icesi.wisecuy.repository;

import edu.icesi.wisecuy.model.Unidad;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UnidadRepository extends JpaRepository<Unidad, Long> {
    List<Unidad> findAllByOrderByOrdenAsc();
}
