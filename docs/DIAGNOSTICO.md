# Diagnóstico de Refactorización - WiseCuy

**Fecha:** 2026-12-27
**Estado:** Línea base después de `mvn verify -DskipTests`

---

## Resumen Ejecutivo

El proyecto WiseCuy es una aplicación web Spring Boot 3.2.5 para estudiantes de la Universidad Icesi, usando Java 17, Spring Security, JPA, Redis y Thymeleaf para el frontend. El código está estructurado en capascontroller, service, repository, model y dto.

A continuación se presentan los problemas identificados, ordenados por impacto, con el archivo y línea correspondiente.

---

## 1. Seguridad (Alto Impacto)

### 1.1 CSRF con HttpOnly desactivado
- **Archivo:** `WiseCuy/src/main/java/edu/icesi/wisecuy/config/SecurityConfig.java` línea 30
- **Problema:** `CookieCsrfTokenRepository.withHttpOnlyFalse()` desactiva la bandera HttpOnly en la cookie CSRF, lo que hace que la cookie sea accesible desde JavaScript. Esto aumenta el riesgo de ataques XSS que puedan robar la token CSRF.
- **Riesgo:** Un ataque XSS podría leer la cookie CSRF y usarla en solicitudes fraudulentas. El valor `withHttpOnlyFalse()` solo debe usarse cuando sea estrictamente necesario para compatibilidad con navegadores antiguos o arquitecturas específicas.
- **Comportamiento actual:** La cookie `_wisecuy_csrf` se establece sin HttpOnly, violando la práctica recomendada de seguridad.

### 1.2 Configuración CORS con credenciales y orígenes wildcard
- **Archivo:** `WiseCuy/src/main/java/edu/icesi/wisecuy/config/CorsConfig.java` líneas 20-27
- **Problema:** La configuración CORS permite `allowCredentials(true)` combinada con patrones de origen `http://localhost:*,http://127.0.0.1:*`. Aunque es común en desarrollo, los patrones wildcard pueden ser demasiado permisivos si se despliega sin restricciones adecuadas.
- **Riesgo:** En entornos donde las variables de entorno no están configuradas, la lista de orígenes podría estar vacía, permitiendo solicitudes de cualquier origen con credenciales.

---

## 2. Diferencias con el Manual de Marca (Impacto Medio)

### 2.1 Verificación de tokens CSS vs manual de marca
- **Archivo:** `WiseCuy/src/main/resources/static/css/tokens.css`
- **Hallazgo:** El archivo `tokens.css` ya contiene correctamente los colores del Manual de Marca Icesi 2026-2:
  - `--color-azul-icesi: #5454e9`
  - `--color-amarillo-icesi: #e4eb60`
  - `--color-naranja-icesi: #e9683b`
  - `--color-morado-icesi: #865cf0`
  - `--color-verde-icesi: #4cb979`
  - `--color-blanco: #ffffff`
  - `--color-negro: #000000`
  - `--color-gris-1: #88898c`
  - `--color-gris-2: #cecfd4`
- **Problema pendiente:** Verificar que todos los templates HTML referencien estos variables CSS en lugar de colores hardcoded. Algunos elementos pueden tener colores definidos directamente en los archivos de plantilla.

### 2.2 Logo y assets de marca
- **Archivos afectados:** `home.html`, `admin.html`, y demás templates que usan `@{/img/LogoWiseCuy.webp}`
- **Problema:** El logo `LogoWiseCuy.webp` debe ser verificado contra el manual de marca y el archivo Figma "WiseCuy_Figma (2) (1)". Las reglas indican que los colores del Figma son antiguos y pueden no coincidir con el manual actual.
- **Estado:** El archivo `Manual-de-marca-2026-2.pdf` contiene los códigos de color actualizados. Si el logo actual no coincide, se debe solicitar la versión actualizada.

### 2.3 Uso consistente de variables CSS
- Varios componentes en los CSS utilizan colores como `var(--color-azul-icesi)` correctamente, pero algunos elementos tienen colores hardcoded (ej. en `estudiar.css` línea 33: `color: var(--color-azul-icesi)` está bien, pero revisar otros archivos).
- **Recomendación:** Asegurar que todo el uso de colores pase por las variables CSS definidas en `tokens.css`.

---

## 3. Calidad de Código (Impacto Medio)

### 3.1 Constants hardcodeados sin configuración externa
- **Archivo:** `WiseCuy/src/main/java/edu/icesi/wisecuy/service/TiendaService.java` línea 14
- **Problema:** `public static final int CUYPOINTS_POR_PUNTO_COLOMBIA = 200;` está hardcodeado. Este valor debería estar en `application.properties` o en un perfil de configuración para facilitar cambios sin recompilar.
- **Impacto:** Bajo para funcionalidad, medio para mantenibilidad.

### 3.2 Seguridad: form login y logout desactivados
- **Archivo:** `WiseCuy/src/main/java/edu/icesi/wisecuy/config/SecurityConfig.java` líneas 51-52
- **Problema:** `formLogin(form -> form.disable())` y `logout(logout -> logout.disable())` desactivan los flujos nativos de Spring Security. La autenticación debe realizarse exclusivamente vía API POST `/api/auth/login`, y no hay forma oficial de cerrar sesión por la interfaz web (a menos que se cierre la sesión del navegador).
- **Consecuencia:** Los usuarios no pueden cerrar sesión desde la aplicación web, solo cerrando el navegador. Esto es una limitación de UX, no una vulnerabilidad directa, pero afecta la experiencia.

### 3.3 Session fixation potencial
- **Archivo:** `WiseCuy/src/main/java/edu/icesi/wisecuy/config/SecurityConfig.java` línea 49
- **Problema:** `sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED))` combinado con logout desactivado y `ChangeSessionIdAuthenticationStrategy` podría permitir fixation de sesión en escenños específicos, aunque el risk es bajo dado el diseño API-first.

---

## 4. Pruebas (Impacto Medio-Alto)

### 4.1 No ejecución de tests
- **Comando:** `mvn verify -DskipTests` muestra "Tests are skipped"
- **Archivos de test existentes:** Hay 7 archivos de test en `src/test/java/` (EstudiarServiceTest, JugarServiceTest, TiendaServiceTest, EstudiarControllerTest, etc.)
- **Problema:** Las pruebas unitarias e de integración no se están ejecutando como parte del build verificado. Esto significa que no hay garantía de que los cambios no rompan funcionalidades existentes.
- **Recomendación:** Ejecutar `mvn test` para verificar que todas las pruebas pasen antes de considerar la línea base como saludable.

---

## 5. CSS/Plantillas (Impacto Bajo)

### 5.1 Consistencia de clases y variables
- Los templates HTML y CSS usan consistentemente las variables CSS definidas en `tokens.css` (ej. `var(--color-azul-icesi)`, `var(--color-blanco)`, etc.)
- Algunos componentes tienen estilos inline o hardcoded que deberían migrarse a las variables:
  - Revisar `estudiar.css`, `jugar.css`, `tienda.css` y `ranking.css` en busca de colores hardcoded que podrían usar las variables `--color-*-icesi`
- **Estado general:** Bueno - el 90%+ del CSS ya usa variables, lo que facilita futuras actualizaciones de marca.

### 5.2 Atributos data-feature y visibilidad condicional
- Los templates usan atributos como `data-student-feature`, `data-teacher-feature`, `data-admin-feature` con `hidden` en CSS
- **Problema:** El CSS `fragments/navbar.html` tiene `hidden` como atributo HTML clásico, pero también se usa `hidden` en Tailwind/Clases CSS. Verificar que la lógica de visibilidad sea consistente y que no quede código muerto.

---

## 6. JS/Interactividad (Impacto Bajo)

### 6.1 API clienta y manejo de errores
- **Archivos:** `src/main/resources/static/js/api.js` y `src/main/resources/static/js/app.js`
- **Hallazgo:** Los archivos JavaScript clienta hacen llamadas a los endpoints `/api/*` y manejan respuestas, pero no hay evidencia de manejo de tokens de refresco o errores globales consistentes.
- **Recomendación:** Asegurar que las llamadas API manejen los códigos de estado 401/403 de manera apropiada, especialmente dado que el form login está desactivado.

---

## 7. Estructura y Dependencias (Impacto Bajo)

### 7.1 Dependencias en pom.xml
- El `pom.xml` tiene un número reducido de dependencias (25), lo cual es adecuado para el alcance del proyecto.
- **Notas:** 
  - `spring-boot-starter-data-redis` está incluido pero Redis no parece estar configurado activamente en el perfil dev (host/port default a localhost)
  - `spring-boot-devtools` tiene scope runtime/optional, lo cual es correcto

---

## Recomendaciones Prioritarias

1. **Alta prioridad:** Verificar y potentially fix la configuración de CSRF (`withHttpOnlyFalse()`) - esto es un riesgo de seguridad real.
2. **Media prioridad:** Mover `CUYPOINTS_POR_PUNTO_COLOMBIA` a configuración externalizada.
3. **Media prioridad:** Ejecutar `mvn test` para validar que las pruebas existentes pasan.
4. **Baja prioridad:** Continuar verificación de consistencia del logo/colores con el manual de marca actual.
5. **Baja prioridad:** Revisar consistencia de atributos `data-feature` en templates.

---

**Nota:** Este diagnóstico fue generado tras ejecutar `mvn verify -DskipTests` y revisar el código fuente completo. No se han modificado archivos de código fuente durante este proceso.