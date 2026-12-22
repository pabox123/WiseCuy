package edu.icesi.wisecuy.repository;

import edu.icesi.wisecuy.model.RankingEntry;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RankingEntryRepository extends JpaRepository<RankingEntry, Long> {
    List<RankingEntry> findTop100ByOrderByPointsDesc();
    Optional<RankingEntry> findByUserId(Long userId);
}
