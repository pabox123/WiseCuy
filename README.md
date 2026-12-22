# WiseCuy

Aplicación educativa para estudiantes de la Universidad Icesi. Incluye una
interfaz adaptable para estudiar, practicar, jugar, consultar rankings y usar
la tienda, además de una API REST con autenticación por sesión.

## Tecnologías

- Java 17, Spring Boot 3.2.5, Maven y Thymeleaf.
- Spring Security, Spring Data JPA/Hibernate, PostgreSQL y H2.
- Redis para la cola de partidas online.
- HTML, CSS y JavaScript.

## Inicio local

Se necesita Java 17+ y Maven 3.6.3+. El perfil `dev` se activa por defecto y
usa una base H2 persistente en `./data/wisecuy`, usuario `sa` y contraseña
vacía. Hibernate crea o actualiza las tablas mapeadas por las entidades JPA.
Al iniciar por primera vez se cargan contenido de ejemplo y el usuario local
`demo` con contraseña `demo1234`.

```bash
mvn spring-boot:run
```

Abre <http://localhost:8080>. Las cuentas de demostración solo deben usarse
en desarrollo:

| Rol | Usuario | Contraseña |
| --- | --- | --- |
| Estudiante | `demo` | `demo1234` |
| Profesor | `profesor` | `profesor123` |
| Administrador | `admin` | `admin1234` |

El registro público crea solo estudiantes. El administrador puede crear
cuentas de cualquiera de los tres roles en `/admin`. Los estudiantes pueden
estudiar, jugar y usar la tienda; profesores pueden estudiar, jugar y ver el
ranking; administradores tienen acceso a todos los módulos. El contenido de
ejemplo y estas cuentas se cargan únicamente en el perfil `dev`.

Para iniciar PostgreSQL y Redis con Docker:

```bash
docker compose up --build
```

Compose configura PostgreSQL y Redis para el perfil local. Puedes cambiar la
contraseña de PostgreSQL con `POSTGRES_PASSWORD`.
El perfil local usa Redis para la cola online; si se ejecuta solo con
`mvn spring-boot:run` y Redis no está disponible, el resto de módulos funciona,
pero matchmaking no y `/actuator/health` devuelve estado no saludable.

## Base de datos

La configuración de desarrollo está en
`src/main/resources/application-dev.properties`:

- `spring.datasource.url`: `jdbc:h2:file:./data/wisecuy;MODE=PostgreSQL;DB_CLOSE_ON_EXIT=FALSE`
- `spring.datasource.username`: `sa`
- `spring.datasource.password`: vacía
- `spring.jpa.hibernate.ddl-auto`: `update`

Las tablas se generan desde las entidades Hibernate; no se mantiene un esquema
SQL separado. El modelo actual crea `app_users`, `avatar`,
`cuypoints_transaction`, `ficha`, `grupo_estudio`, `opcion`, `pregunta`,
`progreso_estudio`, `ranking_entry`, `solicitud_pago`, `tema`, `unidad` y
`user_avatar`.

Los perfiles `staging` y `prod` validan el esquema existente. Configura
`DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `DDL_AUTO`,
`REDIS_HOST`, `REDIS_PORT` y `CORS_ALLOWED_ORIGINS` en esos entornos. Las
variables no tienen credenciales de producción predeterminadas.

## API

Las rutas REST están bajo `/api/**`. Primero solicita el token CSRF en
`GET /api/auth/csrf`; envía el token en el encabezado indicado para las
solicitudes que modifican datos. `POST /api/auth/login` acepta `username` y
`password`; `GET /api/auth/me` devuelve la cuenta actual y
`POST /api/auth/logout` cierra su sesión. `POST /api/auth/register` registra
estudiantes. El administrador gestiona cuentas con `GET /api/admin/users` y
`POST /api/admin/users`.

- `GET /api/estudiar/unidades`, `/unidades/{id}/temas`,
  `/temas/{id}/preguntas` y `/temas/{id}/fichas`.
- `GET /api/estudiar/progreso` y
  `PUT /api/estudiar/temas/{id}/progreso`.
- `POST /api/jugar/responder` y `POST /api/jugar/online`. El matchmaking usa
  Redis; las respuestas y puntuaciones de los rivales aún no se sincronizan en
  tiempo real.
- `GET /api/ranking`.
- `GET /api/tienda/avatares`, `POST /api/tienda/comprar`,
  `POST /api/tienda/conversion`, `POST /api/tienda/pagos` y
  `GET /api/tienda/pagos`.
- `GET /actuator/health` y `/actuator/info`.

La equivalencia de referencia es 200 CuyPoints por Punto Colombia. Las
solicitudes de canje quedan pendientes y no transfieren puntos ni llaman a
Puntos Colombia.

## Rutas de pantalla

| Ruta | Vista |
| --- | --- |
| `/` | `home` |
| `/estudiar` | `estudiar/dashboard` |
| `/estudiar/unidad` | `estudiar/unidad` |
| `/estudiar/cuestionario` | `estudiar/cuestionario` |
| `/estudiar/cuestionario/correcto` | `estudiar/cuestionario-correcto` |
| `/estudiar/cuestionario/incorrecto` | `estudiar/cuestionario-incorrecto` |
| `/estudiar/fichas` | `estudiar/fichas` |
| `/estudiar/fichas/respuesta` | `estudiar/fichas-respuesta` |
| `/jugar/ia` | `jugar/ia` |
| `/jugar/ia/correcto` | `jugar/ia-correcto` |
| `/jugar/ia/incorrecto` | `jugar/ia-incorrecto` |
| `/jugar/online` | `jugar/online` |
| `/ranking` | `ranking/ranking` |
| `/tienda` | `tienda/tienda` |
| `/tienda/avatar` | `tienda/avatar` |
| `/tienda/convertir` | `tienda/convertir` |
| `/tienda/pago` | `tienda/pago` |
| `/login` | `auth/login` |
| `/registro` | `auth/registro` |
| `/admin` | `admin` |

El banco local de demostración incluye 4 unidades, 16 temas, 32 preguntas,
32 fichas y 8 avatares. Es una muestra funcional para probar los flujos; no
es todavía un banco curricular completo.

## Verificación

```bash
mvn verify
```

El proyecto incluye un `Dockerfile` y un workflow de GitHub Actions que
ejecuta la verificación Maven.
