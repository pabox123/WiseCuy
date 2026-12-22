package edu.icesi.wisecuy.service;

import edu.icesi.wisecuy.dto.AnswerResultDto;
import edu.icesi.wisecuy.dto.MatchmakingDto;
import edu.icesi.wisecuy.model.*;
import edu.icesi.wisecuy.repository.*;
import java.time.Duration;
import org.springframework.data.redis.core.ListOperations;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class JugarService {
    private static final long CORRECT_ANSWER_POINTS = 10;
    private static final String QUEUE = "wisecuy:matchmaking:queue";
    private static final String QUEUED = "wisecuy:matchmaking:queued:";
    private static final String MATCH = "wisecuy:matchmaking:match:";
    private static final Duration QUEUE_TTL = Duration.ofMinutes(10);
    private static final Duration MATCH_TTL = Duration.ofMinutes(5);
    private final OpcionRepository opciones;
    private final PreguntaRepository preguntas;
    private final UserRepository users;
    private final CuypointsTransactionRepository transactions;
    private final RankingEntryRepository rankings;
    private final StringRedisTemplate redis;

    public JugarService(OpcionRepository opciones, PreguntaRepository preguntas, UserRepository users,
                        CuypointsTransactionRepository transactions, RankingEntryRepository rankings,
                        StringRedisTemplate redis) {
        this.opciones = opciones; this.preguntas = preguntas; this.users = users;
        this.transactions = transactions; this.rankings = rankings; this.redis = redis;
    }

    @Transactional
    public AnswerResultDto responder(String username, Long preguntaId, Long opcionId) {
        Pregunta pregunta = preguntas.findById(preguntaId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pregunta no encontrada"));
        Opcion opcion = opciones.findByIdAndPreguntaId(opcionId, preguntaId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Opción no válida"));
        if (!opcion.isCorrecta()) return new AnswerResultDto(false, pregunta.getExplicacion(), 0);

        User user = users.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
        user.setCuypoints(user.getCuypoints() + CORRECT_ANSWER_POINTS);
        transactions.save(new CuypointsTransaction(user, CORRECT_ANSWER_POINTS, "Respuesta correcta"));
        rankings.findByUserId(user.getId())
                .ifPresentOrElse(entry -> entry.setPoints(entry.getPoints() + CORRECT_ANSWER_POINTS),
                        () -> rankings.save(new RankingEntry(user, CORRECT_ANSWER_POINTS)));
        return new AnswerResultDto(true, pregunta.getExplicacion(), CORRECT_ANSWER_POINTS);
    }

    public MatchmakingDto buscarPartida(String username) {
        ListOperations<String, String> queue = redis.opsForList();
        ValueOperations<String, String> values = redis.opsForValue();
        String matchKey = MATCH + username;
        String opponent = values.get(matchKey);
        if (opponent != null) {
            redis.delete(matchKey);
            return new MatchmakingDto("MATCHED", opponent);
        }

        String queuedKey = QUEUED + username;
        Boolean added = values.setIfAbsent(queuedKey, "1", QUEUE_TTL);
        if (Boolean.FALSE.equals(added)) {
            opponent = values.get(matchKey);
            if (opponent != null) {
                redis.delete(matchKey);
                return new MatchmakingDto("MATCHED", opponent);
            }
            return new MatchmakingDto("WAITING", null);
        }

        do {
            opponent = queue.leftPop(QUEUE);
        } while (opponent != null && (opponent.equals(username) ||
                !"1".equals(values.get(QUEUED + opponent))));

        if (opponent == null) {
            queue.rightPush(QUEUE, username);
            return new MatchmakingDto("WAITING", null);
        }

        values.set(MATCH + username, opponent, MATCH_TTL);
        values.set(MATCH + opponent, username, MATCH_TTL);
        redis.delete(queuedKey);
        redis.delete(QUEUED + opponent);
        redis.delete(MATCH + username);
        return new MatchmakingDto("MATCHED", opponent);
    }
}
