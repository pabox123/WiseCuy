package edu.icesi.wisecuy.service;

import edu.icesi.wisecuy.dto.RankingDto;
import edu.icesi.wisecuy.repository.RankingEntryRepository;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RankingService {
    private final RankingEntryRepository rankings;
    public RankingService(RankingEntryRepository rankings) { this.rankings = rankings; }

    @Transactional(readOnly = true)
    public java.util.List<RankingDto> top() {
        AtomicInteger position = new AtomicInteger(1);
        return rankings.findTop100ByOrderByPointsDesc().stream()
                .map(entry -> new RankingDto(position.getAndIncrement(), entry.getUser().getUsername(),
                        entry.getUser().getDisplayName(), entry.getPoints())).toList();
    }
}
