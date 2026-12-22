package edu.icesi.wisecuy.config;

import edu.icesi.wisecuy.model.*;
import edu.icesi.wisecuy.repository.*;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Profile("dev")
public class DemoDataInitializer implements ApplicationRunner {
    private final UserRepository users;
    private final UnidadRepository unidades;
    private final TemaRepository temas;
    private final PreguntaRepository preguntas;
    private final OpcionRepository opciones;
    private final FichaRepository fichas;
    private final AvatarRepository avatars;
    private final RankingEntryRepository rankings;
    private final PasswordEncoder passwordEncoder;
    private final String demoUsername;
    private final String demoPassword;
    private final String teacherUsername;
    private final String teacherPassword;
    private final String adminUsername;
    private final String adminPassword;

    public DemoDataInitializer(UserRepository users, UnidadRepository unidades, TemaRepository temas,
                               PreguntaRepository preguntas, OpcionRepository opciones, FichaRepository fichas,
                               AvatarRepository avatars, RankingEntryRepository rankings,
                               PasswordEncoder passwordEncoder,
                               @Value("${wisecuy.demo.username}") String demoUsername,
                               @Value("${wisecuy.demo.password}") String demoPassword,
                               @Value("${wisecuy.demo.teacher-username}") String teacherUsername,
                               @Value("${wisecuy.demo.teacher-password}") String teacherPassword,
                               @Value("${wisecuy.demo.admin-username}") String adminUsername,
                               @Value("${wisecuy.demo.admin-password}") String adminPassword) {
        this.users = users;
        this.unidades = unidades;
        this.temas = temas;
        this.preguntas = preguntas;
        this.opciones = opciones;
        this.fichas = fichas;
        this.avatars = avatars;
        this.rankings = rankings;
        this.passwordEncoder = passwordEncoder;
        this.demoUsername = demoUsername;
        this.demoPassword = demoPassword;
        this.teacherUsername = teacherUsername;
        this.teacherPassword = teacherPassword;
        this.adminUsername = adminUsername;
        this.adminPassword = adminPassword;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        User demoUser = createDemoUser(demoUsername, demoPassword, "WiseCuy Demo",
                Role.ESTUDIANTE, 350_987);
        createDemoUser(teacherUsername, teacherPassword, "Profesor Demo", Role.PROFESOR, 0);
        createDemoUser(adminUsername, adminPassword, "Administrador Demo", Role.ADMIN, 0);

        if (rankings.findByUserId(demoUser.getId()).isEmpty()) {
            rankings.save(new RankingEntry(demoUser, 3_000));
        }
        if (unidades.count() == 0) {
            seedStudyContent();
        }
        seedAvatars();
    }

    private User createDemoUser(String username, String password, String displayName, Role role, long points) {
        return users.findByUsername(username).orElseGet(() -> {
            User user = new User(username, passwordEncoder.encode(password), displayName, role);
            user.setCuypoints(points);
            return users.save(user);
        });
    }

    private void seedStudyContent() {
        seedUnit("Los Pueblos Originarios y la Conquista",
                "Culturas prehispánicas y llegada de los españoles al territorio colombiano.",
                topic("Culturas prehispánicas",
                        q("¿Qué pueblo indígena habitó principalmente el altiplano cundiboyacense?",
                                "Muisca", "Zenú", "Wayuu", "Los muiscas habitaron el altiplano cundiboyacense."),
                        q("¿Qué se asocia con la leyenda de El Dorado?",
                                "Un ritual muisca en la laguna de Guatavita", "La fundación de Cartagena",
                                "La navegación por el río Magdalena",
                                "La leyenda se relaciona con rituales muiscas y la laguna de Guatavita.")),
                topic("Los muiscas",
                        q("¿Qué actividad fue importante para la economía muisca?",
                                "El intercambio de sal y mantas", "La pesca de perlas en el Caribe",
                                "La producción de caucho amazónico",
                                "La sal, las mantas y los productos agrícolas eran parte del intercambio muisca."),
                        q("¿Cómo se llamaba el gobernante de Bacatá?",
                                "Zipa", "Cacique de Turmequé", "Zaque de Hunza",
                                "El zipa gobernaba Bacatá; el zaque gobernaba Hunza.")),
                topic("Taironas y Quimbayas",
                        q("¿En qué región se desarrolló principalmente la cultura tairona?",
                                "Sierra Nevada de Santa Marta", "Altiplano cundiboyacense",
                                "Desierto de la Tatacoa",
                                "Los taironas habitaron la Sierra Nevada de Santa Marta y zonas cercanas."),
                        q("¿Por qué es reconocida la orfebrería quimbaya?",
                                "Por piezas de oro como los poporos", "Por mosaicos de cerámica vidriada",
                                "Por monedas de plata acuñadas",
                                "Los poporos quimbayas son piezas destacadas de la orfebrería prehispánica.")),
                topic("La conquista española",
                        q("¿Quién dirigió la expedición española que llegó al territorio muisca en 1537?",
                                "Gonzalo Jiménez de Quesada", "Pedro de Heredia", "Vasco Núñez de Balboa",
                                "Jiménez de Quesada encabezó la expedición que llegó al territorio muisca."),
                        q("¿En qué año se fundó Santa Fe de Bogotá?",
                                "1538", "1492", "1550", "La fundación hispánica de Santa Fe de Bogotá se fecha en 1538.")));

        seedUnit("La Colonia y el Grito de Independencia",
                "Organización colonial y acontecimientos que iniciaron la independencia.",
                topic("Gobierno y sociedad colonial",
                        q("¿Qué institución asesoraba a la Corona española sobre sus territorios americanos?",
                                "El Consejo de Indias", "El Congreso de Angostura", "El Cabildo de Cartagena",
                                "El Consejo de Indias asesoraba a la Corona en asuntos de ultramar."),
                        q("¿Qué institución local reunía a autoridades y vecinos de una ciudad colonial?",
                                "El cabildo", "La Audiencia", "El virreinato",
                                "El cabildo atendía asuntos del gobierno local.")),
                topic("Economía colonial",
                        q("¿Qué sistema asignaba a un encomendero tributos y trabajo indígena bajo obligaciones legales?",
                                "La encomienda", "La mita republicana", "El resguardo",
                                "La encomienda otorgaba el derecho a recibir tributo y trabajo indígena."),
                        q("¿Qué puerto caribeño fue clave para el comercio y las defensas coloniales?",
                                "Cartagena de Indias", "Honda", "Pasto",
                                "Cartagena de Indias fue un puerto estratégico del sistema colonial español.")),
                topic("El 20 de julio de 1810",
                        q("¿En qué fecha ocurrió el Grito de Independencia de Santa Fe?",
                                "20 de julio de 1810", "7 de agosto de 1819", "11 de noviembre de 1811",
                                "El movimiento del 20 de julio de 1810 inició el proceso juntista en Santa Fe."),
                        q("¿Qué documento redactó Camilo Torres en 1809 para reclamar igualdad política?",
                                "Memorial de Agravios", "Acta de Federación", "Constitución de Cúcuta",
                                "El Memorial de Agravios expuso reclamos de representación de los criollos.")),
                topic("Campaña libertadora",
                        q("¿Qué batalla del 7 de agosto de 1819 fue decisiva para la independencia de Nueva Granada?",
                                "Batalla de Boyacá", "Batalla de Pichincha", "Batalla de Ayacucho",
                                "La victoria patriota en Boyacá aseguró el control de Santa Fe."),
                        q("¿Quién comandó el ejército libertador en la campaña que cruzó los Andes en 1819?",
                                "Simón Bolívar", "José de San Martín", "Francisco de Miranda",
                                "Simón Bolívar dirigió la campaña libertadora de Nueva Granada en 1819.")));

        seedUnit("La Gran Colombia y el Siglo XIX",
                "Formación de la Gran Colombia y transformaciones políticas del siglo XIX.",
                topic("La Gran Colombia",
                        q("¿Qué congreso estableció la República de Colombia en 1819?",
                                "Congreso de Angostura", "Congreso de Cúcuta de 1821", "Congreso de Panamá",
                                "El Congreso de Angostura aprobó la Ley Fundamental de Colombia en 1819."),
                        q("¿Quién fue el primer presidente de la Gran Colombia?",
                                "Simón Bolívar", "Francisco de Paula Santander", "Antonio Nariño",
                                "Bolívar fue presidente y Santander vicepresidente de la Gran Colombia.")),
                topic("Constitución de Cúcuta",
                        q("¿En qué año se promulgó la Constitución de Cúcuta?",
                                "1821", "1810", "1830", "El Congreso de Cúcuta aprobó la constitución de la república en 1821."),
                        q("¿Qué ciudad fue la capital de la Gran Colombia?",
                                "Bogotá", "Caracas", "Quito",
                                "Bogotá fue establecida como capital de la República de Colombia.")),
                topic("Disolución y Nueva Granada",
                        q("¿En qué año se disolvió la Gran Colombia?",
                                "1830-1831", "1819-1820", "1857-1858",
                                "La disolución se produjo entre 1830 y 1831 con las separaciones de Venezuela y Ecuador."),
                        q("¿Cómo se llamó el Estado que surgió en el territorio central tras la disolución?",
                                "República de la Nueva Granada", "Confederación Perú-Boliviana",
                                "Provincias Unidas del Río de la Plata",
                                "La República de la Nueva Granada sucedió a la Gran Colombia en el territorio central.")),
                topic("Cambios políticos del siglo XIX",
                        q("¿Qué dos partidos se organizaron en Colombia a mediados del siglo XIX?",
                                "Liberal y Conservador", "Federal y Unitario", "Realista y Patriota",
                                "Los partidos Liberal y Conservador se consolidaron durante el siglo XIX."),
                        q("¿Qué característica tuvo la Constitución colombiana de 1886?",
                                "Fortaleció un Estado centralista", "Creó la Gran Colombia",
                                "Estableció el voto femenino",
                                "La Constitución de 1886 organizó un Estado centralizado y rigió hasta 1991.")));

        seedUnit("El Siglo XX: Violencia y Frente Nacional",
                "El Bogotazo, el periodo de La Violencia y el acuerdo del Frente Nacional.",
                topic("El Bogotazo",
                        q("¿Qué asesinato desencadenó el Bogotazo el 9 de abril de 1948?",
                                "Jorge Eliécer Gaitán", "Rafael Uribe Uribe", "Luis Carlos Galán",
                                "El asesinato del líder liberal Jorge Eliécer Gaitán provocó el Bogotazo."),
                        q("¿En qué ciudad comenzó el Bogotazo?",
                                "Bogotá", "Cali", "Medellín",
                                "Los disturbios comenzaron en Bogotá tras el asesinato de Gaitán.")),
                topic("La Violencia",
                        q("¿Qué periodo de conflicto bipartidista es conocido como La Violencia?",
                                "Aproximadamente de 1948 a 1958", "De 1810 a 1819",
                                "De 1974 a 1991",
                                "La Violencia se intensificó tras 1948 y disminuyó con el inicio del Frente Nacional."),
                        q("¿Qué partidos estuvieron principalmente enfrentados durante La Violencia?",
                                "Liberal y Conservador", "Liberal y Comunista", "Federalista y Centralista",
                                "El conflicto tuvo como protagonistas principales a liberales y conservadores.")),
                topic("El Frente Nacional",
                        q("¿Qué acuerdo estableció la alternancia del poder entre liberales y conservadores?",
                                "El Frente Nacional", "La Gran Colombia", "La Regeneración",
                                "El Frente Nacional estableció alternancia presidencial entre 1958 y 1974."),
                        q("¿Entre qué años gobernó el Frente Nacional?",
                                "1958 y 1974", "1930 y 1946", "1974 y 1991",
                                "El acuerdo del Frente Nacional rigió entre 1958 y 1974.")),
                topic("Constitución de 1991",
                        q("¿Qué constitución reemplazó la de 1886?",
                                "La Constitución de 1991", "La Constitución de Cúcuta", "La Constitución de Rionegro",
                                "La Constitución Política de 1991 reemplazó la carta de 1886."),
                        q("¿Qué mecanismo de participación incorporó la Constitución de 1991?",
                                "La acción de tutela", "La encomienda", "El cabildo colonial",
                                "La Constitución de 1991 creó la acción de tutela para la protección inmediata de derechos.")));
    }

    private void seedUnit(String name, String description, TopicSeed... topicsToSeed) {
        Unidad unidad = unidades.save(new Unidad(name, description, Math.toIntExact(unidades.count() + 1)));
        for (int index = 0; index < topicsToSeed.length; index++) {
            TopicSeed seed = topicsToSeed[index];
            Tema tema = temas.save(new Tema(seed.name(), index + 1, unidad));
            for (QuestionSeed question : seed.questions()) {
                Pregunta savedQuestion = preguntas.save(new Pregunta(question.prompt(),
                        question.explanation(), tema));
                opciones.saveAll(List.of(
                        new Opcion(question.correct(), true, savedQuestion),
                        new Opcion(question.distractor1(), false, savedQuestion),
                        new Opcion(question.distractor2(), false, savedQuestion)));
            }
            fichas.saveAll(seed.cards().stream()
                    .map(card -> new Ficha(card.front(), card.back(), tema)).toList());
        }
    }

    private TopicSeed topic(String name, QuestionSeed... questions) {
        return new TopicSeed(name, List.of(questions), List.of(
                new FlashcardSeed(questions[0].prompt(), questions[0].correct()),
                new FlashcardSeed(questions[1].prompt(), questions[1].correct())));
    }

    private QuestionSeed q(String prompt, String correct, String distractor1,
                           String distractor2, String explanation) {
        return new QuestionSeed(prompt, correct, distractor1, distractor2, explanation);
    }

    private void seedAvatars() {
        List<Avatar> seedAvatars = List.of(
                new Avatar("Cuy Salsero", "/img/cuySalsero.webp", 500),
                new Avatar("Rey Cuy", "/img/cuyRey.webp", 500),
                new Avatar("Cuyquette", "/img/cuyCoquette.webp", 500),
                new Avatar("Cuy Icesista", "/img/cuyIcesista.webp", 800),
                new Avatar("Simón Cuylívar", "/img/cuySimonCuylibar.webp", 5_000),
                new Avatar("Gabriel Cuycia Márquez", "/img/cuyGarciaMarques.webp", 2_550),
                new Avatar("Shacuyra", "/img/cuyshakira.webp", 10_000),
                new Avatar("Cuy Galán", "/img/cuyGalan.webp", 50_000));
        List<String> existingImages = avatars.findAll().stream().map(Avatar::getImageUrl).toList();
        avatars.saveAll(seedAvatars.stream()
                .filter(avatar -> !existingImages.contains(avatar.getImageUrl())).toList());
    }

    private record TopicSeed(String name, List<QuestionSeed> questions, List<FlashcardSeed> cards) {}
    private record QuestionSeed(String prompt, String correct, String distractor1,
                                String distractor2, String explanation) {}
    private record FlashcardSeed(String front, String back) {}
}
