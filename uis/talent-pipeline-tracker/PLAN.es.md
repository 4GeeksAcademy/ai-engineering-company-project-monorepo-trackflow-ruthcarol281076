# PLAN — Talent Pipeline Tracker

Plan de trabajo por fases derivado de [`SPEC.es.md`](./SPEC.es.md) (§13). Cada fase se implementa por separado: al terminarla se valida, se informa y se espera la aprobación antes de pasar a la siguiente.

## Estado

| Fase | Objetivo | Depende de | Estado |
| --- | --- | --- | --- |
| **F0 — Base documental** | SPEC aprobada y traducida. | — | Completada |
| **F1 — Capa de datos** | Tipos y acceso a la API, sin UI. | F0 | Completada |
| **F2 — Listado** | RF-01, RF-02 y RF-08 en `/`. | F1 | Completada (validada en navegador) |
| **F3 — Detalle y cambio de estado/etapa** | RF-03 y RF-04. | F1 | Completada (validada en navegador) |
| **F4 — Notas** | RF-05. | F3 | Completada (validada en navegador) |
| **F5 — Modales de alta y edición** | RF-06, RF-07 y botón "Nueva candidatura" (TK-06). | F2, F3 | Completada (validada en navegador; ajustes aplicados: aviso ligado a filtros y acciones, decimales en años de experiencia, cierre bloqueado durante el envío) |
| **F6 — Cierre** | Revisión de §11 y documentación. | F2–F5 | Completada (revisión de código, README actualizados y recorrido manual de §11 y comprobación visual aprobados) |

## Fases

### F0 — Base documental

- `SPEC.es.md` como fuente y `SPEC.md` como traducción.
- Enlace de `CONTEXT.md` a `SPEC.md` y de `CONTEXT.es.md` a `SPEC.es.md`.

### F1 — Capa de datos

**Entregables**

- `types/records.ts`: tipos de §4 de la SPEC.
- `types/labels.ts`: etiquetas de estado y etapa (TK-05).
- `services/config.ts`: URL base de la API leída de `NEXT_PUBLIC_API_URL` (definida en `.env.local`).
- `services/http.ts`: cliente `fetch` con `async/await` y errores normalizados (`ApiError` con código HTTP y mensaje legible; soporta `{"error": "..."}` de 404 y `{"detail": [...]}` de 422).
- `services/records.ts`: funciones por endpoint (`listRecords`, `getRecord`, `createRecord`, `updateRecord`, `patchRecord`, `listNotes`, `addNote`, `deleteNote`).

**Validación**: `npm run lint` y `npm run build`. Sin UI, así que no hay comprobación manual en navegador.

### F2 — Listado

**Entregables**: `useCandidates`, `CandidateList`, `CandidateTable`, `CandidateFilters`, `Pagination`, `StatusBadge`, `StageBadge`, `LoadingState`, `ErrorState`, `EmptyState`, `app/page.tsx`. Filtros, búsqueda (300 ms) y página en la URL (TK-03).

**Validación**: lint y build. Manual: filtros, búsqueda, recarga con filtros, paginación, error con la red desactivada.

### F3 — Detalle y cambio de estado/etapa

**Entregables**: `useCandidate`, `CandidateDetail`, `StatusStageControls`, `app/candidates/[id]/page.tsx`, `not-found.tsx`. Enlace de vuelta que conserva los filtros.

**Validación**: lint y build. Manual: ID válido, ID inexistente (404), PATCH de estado y etapa.

### F4 — Notas

**Entregables**: `useNotes`, `NotesPanel`, `NoteItem`. Alta, baja con confirmación y recarga del contador.

**Validación**: lint y build. Manual en el playground con notas de prueba, que se eliminan al terminar.

### F5 — Modales de alta y edición

**Entregables**: `Modal`, `FieldError`, `Feedback`, `CandidateForm`, `useFormState`, `CreateCandidateModal`, `EditCandidateModal`, y los botones "Nueva candidatura" y "Editar".

**Validación**: lint y build. Manual: validación de campos, 422 por campo, Escape, foco atrapado y devuelto, éxito y error.

### F6 — Cierre

**Entregables**: revisión completa de los criterios de §11 de la SPEC, README del proyecto actualizado y SPEC y traducción sincronizadas si cambian.

**Validación**: lint y build finales, y recorrido de §11 contra la API.

## Reglas de ejecución

- Una fase cada vez. No se avanza a la siguiente sin aprobación.
- Máximo dos intentos de corrección ante un error; después se informa del fallo.
- Sin librerías de gestión de estado externas.
- Sin tests automáticos salvo que se soliciten explícitamente.
