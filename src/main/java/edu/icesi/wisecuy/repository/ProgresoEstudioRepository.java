package edu.icesi.wisecuy.repository;

import edu.icesi.wisecuy.model.ProgresoEstudio;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProgresoEstudioRepository extends JpaRepository<ProgresoEstudio, Long> {
    List<ProgresoEstudio> findByUserUsername(String username);
    Optional<ProgresoEstudio> findByUserUsernameAndTemaId(String username, Long temaId);
}
