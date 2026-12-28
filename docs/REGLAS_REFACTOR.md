# Reglas de refactorización — WiseCuy

Estas reglas rigen todas las fases de la refactorización de WiseCuy. Se aplican a todo el equipo y a cualquier asistente que trabaje sobre el repositorio.

## 1. Operaciones de Git prohibidas

Está **prohibido** usar:

- `git add`
- `git commit`
- `git push`
- `git merge`
- `git rebase`
- `git reset`
- `git restore`
- `git checkout`
- `git stash`

Solo se permiten: `git status`, `git diff` y `git log`.

## 2. Cierre de cada fase

Al final de cada fase, entregar **únicamente el nombre del commit** (formato tipo: `descripción`) y detenerse. El usuario se encarga del resto (commit, push, etc.).

## 3. Principio de refactorización

Refactorizar es **mejorar el código sin cambiar el comportamiento**:

- Mismas rutas.
- Mismas APIs.
- Mismos permisos por rol.
- CSRF igual.
- Mismos datos.
- Mismos textos.

## 4. Bugs y fallos de seguridad

Si se encuentra un bug o un fallo de seguridad:

1. Reportarlo.
2. **Preguntar al usuario antes de cambiar la conducta.**
3. No modificar nada hasta recibir instrucciones.

## 5. Carpeta `data/` y esquema de base de datos

- No borrar la carpeta `data/`.
- No cambiar el esquema de la base de datos sin preguntar al usuario.

## 6. Colores, tipografía y logos

- Siguen el manual de marca de la Universidad Icesi que está en la carpeta del proyecto (`Manual-de-marca-2026-2.pdf`).
- El archivo `WiseCuy_Figma (2) (1).pdf` es solo guía de distribución: sus colores son **antiguos**, no usarlos como referencia de color.
- Si no se puede leer alguno de los dos archivos, avisar al usuario y pedir los códigos de color; **no inventar colores**.

## 7. Skills

- Buscar las skills primero en `.claude/skills`.
- Si no están o son marcadores vacíos, leer los `SKILL.md` en `/home/pabox/Descargas/skillIsue/skills/skills/<nombre>/`.
- Usar solo las que apliquen a **Java, Spring, Thymeleaf, CSS y JS**.
- Nada de Expo, Swift ni Sonner.
- Informar qué skills se usaron.

## 8. Librerías

- No instalar librerías sin preguntar al usuario.
- Decir siempre qué no se pudo comprobar.

## 9. Trabajo entregable de diagnóstico

- No modificar código durante el diagnóstico.
- Ejecutar `mvn verify` para tener la línea base.
- Revisar todo el proyecto.
- Entregar `docs/DIAGNOSTICO.md`: problemas ordenados por impacto (código, seguridad, pruebas, CSS, plantillas, JS y diferencias con el manual de marca), con **archivo y línea** de cada uno.
