package edu.icesi.wisecuy.service;

import edu.icesi.wisecuy.dto.AnswerResultDto;
import edu.icesi.wisecuy.dto.MatchmakingDto;
import edu.icesi.wisecuy.model.*;
import edu.icesi.wisecuy.repository.*;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class JugarService {
    private static final long CORRECT_ANSWER_POINTS = 10;
    private static final String QUEUE = "wisecuy:matchmaking:queue";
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
        String opponent = redis.opsForList().leftPop(QUEUE);
        if (opponent != null && !opponent.equals(username)) {
            return new MatchmakingDto("MATCHED", opponent);
        }
        redis.opsForList().rightPush(QUEUE, username);
        return new MatchmakingDto("WAITING", null);
    }
}
