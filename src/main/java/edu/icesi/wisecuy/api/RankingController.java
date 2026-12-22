package edu.icesi.wisecuy.api;

import edu.icesi.wisecuy.dto.RankingDto;
import edu.icesi.wisecuy.service.RankingService;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ranking")
public class RankingController {
    private final RankingService service;
    public RankingController(RankingService service) { this.service = service; }
    @GetMapping
    public List<RankingDto> top() { return service.top(); }
}
