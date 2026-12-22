# WiseCuy

Aplicación educativa para estudiantes de la Universidad Icesi. Reúne módulos
de estudio, cuestionarios, fichas, juegos, ranking y tienda virtual, siguiendo
las pantallas de Figma y el manual de marca institucional (azul Pantone 2131 C,
`#5454E9`, y blanco).

## Tecnologías

- Java 17, Spring Boot 3.2.5 y Maven.
- Spring MVC, Thymeleaf, Spring Security con sesión y CSRF.
- Spring Data JPA con PostgreSQL; Redis para matchmaking.
- HTML, CSS y JavaScript para la interfaz.

## Ejecutar localmente

Se necesita Java 17+, Maven 3.6.3+ y Docker con Docker Compose. La forma más
sencilla de iniciar la aplicación y sus servicios es:

```bash
docker compose up --build
```

Abre <http://localhost:8080>. El Compose local usa PostgreSQL y Redis; define
`POSTGRES_PASSWORD` antes de iniciar para cambiar la contraseña de desarrollo
(el valor predeterminado `wisecuy` no debe usarse en producción).

Para ejecutar Spring Boot directamente, inicia PostgreSQL y Redis localmente y
configura sus conexiones:

```bash
export DATABASE_URL=jdbc:postgresql://localhost:5432/wisecuy
export DATABASE_USERNAME=wisecuy
export DATABASE_PASSWORD=wisecuy
export REDIS_HOST=localhost
export REDIS_PORT=6379
mvn spring-boot:run
```

El perfil predeterminado es `dev`: crea/actualiza el esquema con Hibernate y
usa la base de datos local. Para seleccionar otro perfil:

```bash
SPRING_PROFILES_ACTIVE=staging mvn spring-boot:run
```

Los perfiles `staging` y `prod` validan que el esquema ya exista y desactivan
detalles de error y SQL en la respuesta/log. Configura las variables
`DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `REDIS_HOST`,
`REDIS_PORT` y `DDL_AUTO` según el entorno. En los perfiles no locales, define
también `CORS_ALLOWED_ORIGINS` como una lista separada por comas de patrones de
origen permitidos. `SHOW_SQL` controla el registro SQL en desarrollo.

Para ejecutar las pruebas y verificaciones:

```bash
mvn verify
```

## API

Los endpoints REST están bajo `/api/**`; la autenticación usa una sesión HTTP.
Primero solicita un token CSRF en `GET /api/auth/csrf`, luego envía el token en
el encabezado indicado junto con las solicitudes que modifican datos.
`POST /api/auth/login` acepta `username` y `password`; `GET /api/auth/me` devuelve
el usuario autenticado y `POST /api/auth/logout` cierra la sesión. Los endpoints
de la API requieren el rol `ESTUDIANTE` o `ADMIN`, salvo inicio de sesión y
consulta del token CSRF.

- `GET /api/estudiar/unidades`, `/unidades/{id}/temas`,
  `/temas/{id}/preguntas` y `/temas/{id}/fichas`: contenido de estudio.
- `GET /api/estudiar/progreso` y
  `PUT /api/estudiar/temas/{id}/progreso`: progreso del estudiante.
- `POST /api/jugar/responder` y `POST /api/jugar/online`: respuestas y
  búsqueda de partida.
- `GET /api/ranking`: ranking.
- `GET /api/tienda/avatares` y `POST /api/tienda/comprar`: avatares y compras.
- `POST /api/tienda/conversion`: calcula la equivalencia de puntos.
- `POST /api/tienda/pagos` y `GET /api/tienda/pagos`: crea y consulta
  solicitudes de conversión a Puntos Colombia.
- `GET /actuator/health` y `/actuator/info`: estado y datos básicos de la app.

La equivalencia configurada es **200 CuyPoints = 1 Punto Colombia**. No hay
pasarela ni integración externa: las solicitudes de pago se guardan como
`PENDING` y no descuentan CuyPoints ni simulan una transferencia o un cobro.
Los perfiles de entorno crean el esquema cuando corresponde, pero no incluyen
datos de prueba ni registro público de usuarios; el contenido y las cuentas
deben provisionarse antes de usar la API.

## Build de contenedor y CI

El `Dockerfile` construye el JAR en una etapa Maven y lo ejecuta en una imagen
JRE. `docker-compose.yml` levanta la app, PostgreSQL y Redis. GitHub Actions
ejecuta `mvn verify` en los pull requests y publica la imagen en GHCR al hacer
push a `main` o a una etiqueta.
