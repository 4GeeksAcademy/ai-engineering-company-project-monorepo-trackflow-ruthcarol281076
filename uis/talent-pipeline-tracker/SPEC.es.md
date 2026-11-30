# SPEC — Frontend del Talent Pipeline Tracker

> Versión en inglés: [`SPEC.md`](./SPEC.md). Ante cualquier diferencia, prevalece este documento.

## 1. Resumen y objetivos

El equipo de People & Talent de TrackFlow gestiona el proceso de selección del **Asistente de Dirección** (sede de Zaragoza), con más de 100 candidaturas. Hoy el seguimiento se hace en una hoja de cálculo, notas dispersas y correos, lo que ha provocado pérdida de notas y estados desactualizados.

Esta herramienta es el **frontend interno** que consume la API REST del Talent Tracker ya desplegada. Objetivos:

- Ver todas las candidaturas de un vistazo (nombre, puesto, estado y etapa).
- Filtrar por estado y etapa, y buscar por nombre o email, sin recargar la página.
- Abrir el detalle de una candidatura sin perder el contexto del listado.
- Cambiar estado o etapa, gestionar notas internas, registrar y editar candidaturas.
- Comunicar siempre el estado de cada operación asíncrona (cargando, éxito, error).

Es una herramienta interna que usarán personas reales desde el primer día: no puede fallar en silencio.

## 2. Contexto y fuentes

- **Empresa:** TrackFlow (logística de última milla y gestión de almacenes, Los Ángeles y Zaragoza). La herramienta la construye TrackFlow Tech para People & Talent.
- **Contexto técnico:** [`CONTEXT.es.md`](../../CONTEXT.es.md) en la raíz.
- **Briefing del encargo:** [`BRIEFING.es.md`](./BRIEFING.es.md) de esta carpeta.
- **API:** Talent Tracker API (`https://playground.4geeks.com/tracker/api/v1`). Documentación en `/tracker/api/v1/docs` y OpenAPI en `/tracker/api/v1/openapi.json`.

La API es compartida por todos los contextos del curso: **no se adaptan sus campos ni sus valores**. La interfaz sí traduce esos valores a etiquetas en español.

## 3. Decisiones de implementación

### TK-01 — Stack

Next.js (App Router) + React + TypeScript, con Tailwind CSS y ESLint, creado con `create-next-app` en `uis/talent-pipeline-tracker`. Sin librerías de gestión de estado: el estado vive en hooks y componentes.

Next.js queda aprobado para esta aplicación por encargo explícito. `CONTEXT.es.md` ya se ha actualizado, porque indicaba que las interfaces de `uis/` son HTML estático sin frameworks.

### TK-02 — Acceso a la API

- Toda la comunicación pasa por una capa única en `services/` (cliente `fetch` con `async/await`), que devuelve datos tipados o lanza un error normalizado.
- La URL base se define en `services/config.ts`, con valor por defecto apuntando al playground. La API no requiere autenticación.
- Las llamadas se hacen desde componentes cliente (`"use client"`) mediante hooks, porque el listado y el detalle cambian tras cada interacción. No se usan Server Actions en este hito.

### TK-03 — Estado del listado en la URL

Filtros, búsqueda y página viven en los query parameters (`status`, `stage`, `search`, `page`), leídos con `useSearchParams` y actualizados con `router.replace` (sin recarga completa). Así se conservan al volver desde el detalle.

- La búsqueda se aplica con un retardo de 300 ms tras la última pulsación.
- Los filtros se aplican en el servidor mediante los parámetros que ya soporta la API (`status`, `stage`, `search`).
- Cambiar un filtro o la búsqueda vuelve a la página 1.

### TK-04 — Paginación

`GET /records` devuelve un sobre paginado, no un array:

```json
{ "total": 100, "page": 1, "limit": 2, "data": [ ... ] }
```

El listado usa `page` y `limit` con tamaño de página **20** (valor por defecto de la API), con controles anterior/siguiente y el total visible.

### TK-05 — Traducción de valores

Las etiquetas se toman del briefing. Nunca se muestran valores crudos de la API.

| Campo | Valor API | Etiqueta UI |
| --- | --- | --- |
| `status` | `received` | Recibida |
| `status` | `in_progress` | En proceso |
| `status` | `selected` | Seleccionada |
| `status` | `discarded` | Descartada |
| `stage` | `pending` | Pendiente de revisión |
| `stage` | `review` | En revisión |
| `stage` | `personal_interview` | Entrevista personal |
| `stage` | `technical_interview` | Entrevista técnica |
| `stage` | `offer_presented` | Oferta presentada |

Esta correspondencia vive en un único módulo (`types/labels.ts`) usado por todos los componentes.

### TK-06 — Altas y ediciones en modal

El alta y la edición se hacen en un **modal** (`Modal`), no en páginas propias:

- **Alta:** se abre desde el botón "Nueva candidatura" del listado. Ver RF-06.
- **Edición:** se abre desde el botón "Editar" del detalle. Ver RF-07.

El modal no cambia la URL. Al cerrarlo sin guardar se descartan los cambios, con confirmación si hay datos introducidos. Mientras está abierto, el foco queda atrapado dentro del modal, se cierra con Escape y devuelve el foco al botón que lo abrió. Mientras hay un envío en curso, el cierre (Escape, botón × y Cancelar) queda bloqueado.

### TK-07 — Feedback de operaciones

Cada operación de escritura (POST, PUT, PATCH, DELETE) muestra su resultado: un mensaje de éxito que permanece hasta la siguiente acción, o un mensaje de error que permanece hasta que el usuario lo cierre o reintente. Los errores 422 se muestran junto al campo correspondiente cuando es posible.

### TK-08 — Identidad visual (backoffice de TrackFlow)

La interfaz replica la línea visual del backoffice (`uis/backoffice/index.html`), que es la referencia de layout, y usa la paleta del sistema de diseño de `uis/flip7-2-DESIGN.md`, cuyos colores coinciden con los del backoffice.

- **Layout**: barra lateral fija en escritorio (`w-72`, fondo `bg-white/85`, logotipo "TF" y "TRACKFLOW P&T"), y columna principal con cabecera pegajosa (`bg-white/80 backdrop-blur-xl`), contenido centrado (máx. 1440px) y pie. En móvil, la navegación se abre desde un botón ☰ en la cabecera.
- **Tokens** (`app/globals.css`, bloque `@theme`): `ink #153B3A`, `teal #2BA8A2`, `teal-dark #1E8C86`, `mist #E8F6F5`, `gold #FFD23F`, `cream #FFF8E7`, `coral #EF6C4A`, `paper #F5F8F7`. Sombras `soft` y `lift`.
- **Tipografía**: Space Grotesk para títulos y DM Sans para el texto, cargadas con `next/font/google`, como en el backoffice.
- **Idioma**: `lang="es"`. La interfaz no muestra la plantilla por defecto de Next.js.
- **Estilo**: pastillas y tarjetas redondeadas, bordes `ink/10`, badges con punto de estado, y estado activo de navegación en dorado con sombra desplazada. Los botones de acción principal usarán las sombras de color del sistema Flip7 (`shadow-teal-glow`, `shadow-accent-glow`) al implementarse en la fase de formularios.

## 4. Modelo de datos (tipos TypeScript)

Los tipos se definen en `types/records.ts` a partir de la OpenAPI, con las particularidades observadas en la respuesta real.

```ts
export type RecordStatus = "received" | "in_progress" | "selected" | "discarded";

export type RecordStage =
  | "pending"
  | "review"
  | "personal_interview"
  | "technical_interview"
  | "offer_presented";

export interface Note {
  id: string;
  record_id: string;
  content: string;
  created_at: string; // ISO 8601
}

export interface RecordOut {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  position: string;
  linkedin_url: string | null;
  cv_url: string | null;
  status: RecordStatus;
  stage: RecordStage;
  experience_years: number;
  applied_at: string; // ISO 8601
  updated_at: string; // ISO 8601
  notes_count: number;
}

export interface RecordCreate {
  full_name: string;
  email: string;
  phone: string;
  position: string;
  linkedin_url?: string | null;
  cv_url?: string | null;
  experience_years: number;
}

export interface RecordPatch {
  status?: RecordStatus;
  stage?: RecordStage;
}

export interface RecordsPage {
  total: number;
  page: number;
  limit: number;
  data: RecordOut[];
}

export interface NoteCreate {
  content: string;
}

export interface ApiValidationError {
  detail: { loc: (string | number)[]; msg: string; type: string }[];
}
```

Notas sobre la API:

- `status` y `stage` se tipan como uniones de literales. La OpenAPI los declara como `string`, pero la documentación enumera exactamente esos valores.
- La OpenAPI no define el esquema de respuesta de `GET /records` ni de `/notes`. Los tipos se basan en la respuesta observada. Los elementos de `GET /records` incluyen además un array `notes` que la interfaz **no** usa: el detalle carga sus notas con `GET /records/:id/notes`.
- `RecordCreate` exige `full_name`, `email`, `phone`, `position` y `experience_years`. `linkedin_url` y `cv_url` son opcionales y admiten `null`.

## 5. Estructura de carpetas

Se mantiene la estructura que genera `create-next-app` y se añade:

```text
uis/talent-pipeline-tracker/
├── app/
│   ├── layout.tsx                    # Layout común: sidebar, cabecera, contenido y pie (TK-08)
│   ├── page.tsx                      # Listado de candidaturas (/)
│   ├── candidates/[id]/
│   │   ├── page.tsx                  # Detalle de candidatura (/candidates/[id])
│   │   └── not-found.tsx             # Candidatura no encontrada
├── components/                       # Componentes (§6)
│   ├── layout/                       # Sidebar, cabecera, pie, logotipo y navegación
├── hooks/                            # Hooks de datos y estado asíncrono (§7)
├── services/
│   ├── config.ts                     # URL base de la API
│   ├── http.ts                       # Cliente fetch común y normalización de errores
│   └── records.ts                    # Funciones por endpoint (records y notes)
├── types/
│   ├── records.ts                    # Tipos de la API (§4)
│   └── labels.ts                     # Etiquetas de status y stage (TK-05)
├── README.es.md / README.md
└── SPEC.es.md
```

Las páginas de `app/` solo componen componentes y hooks; la lógica de datos no vive en ellas.

## 6. Componentes

| Componente | Ubicación | Función |
| --- | --- | --- |
| `AppHeader` | `components/layout/` | Cabecera pegajosa con la sección "People & Talent", el título de la página según la ruta y la etiqueta "Demo". En móvil incluye el menú de navegación desplegable. |
| `Sidebar` | `components/layout/` | Barra lateral fija en escritorio con el logotipo, la navegación (marca activa según la ruta) y la tarjeta de contexto de People & Talent. |
| `AppFooter` | `components/layout/` | Pie con el nombre de la herramienta y la advertencia de datos demostrativos. |
| `Logo` | `components/layout/` | Logotipo "TF" y "TRACKFLOW P&T", enlaza al listado. Lo usa `Sidebar`. |
| `CandidateList` | `components/candidates/` | Compone el listado de `/`: filtros, estados de carga/error/vacío, tabla y paginación. Es el único punto que consume `useCandidates`. |
| `CandidateDetail` | `components/candidates/` | Muestra la ficha completa de una candidatura (RF-03) con un enlace de vuelta que conserva filtros y página. Llama a `notFound()` ante un 404. |
| `StatusStageControls` | `components/candidates/` | Selectores de estado y etapa que lanzan PATCH al cambiar y muestran feedback de guardado, éxito o error (RF-04). |
| `NotesPanel` | `components/candidates/` | Notas internas de la candidatura: listado con carga, error y vacío, formulario de alta con validación y feedback (RF-05). |
| `NoteItem` | `components/candidates/` | Una nota con su fecha y el borrado con confirmación en línea (RF-05). |
| `CandidateTable` | `components/candidates/` | Tabla del listado con nombre, puesto, estado y etapa. Cada fila enlaza al detalle. |
| `CandidateFilters` | `components/candidates/` | Selectores de estado y etapa, y campo de búsqueda. Escriben en la URL (TK-03). |
| `Pagination` | `components/ui/` | Controles anterior/siguiente y texto "X–Y de Z". |
| `StatusBadge` | `components/candidates/` | Muestra un estado con su etiqueta y color. |
| `StageBadge` | `components/candidates/` | Muestra una etapa con su etiqueta. |
| `Modal` | `components/ui/` | Diálogo accesible: foco atrapado, cierre con Escape, foco devuelto al abrir. Lo usan el alta y la edición. |
| `CandidateForm` | `components/candidates/` | Formulario compartido de alta y edición: valida campos requeridos, envía y muestra errores. |
| `CreateCandidateModal` | `components/candidates/` | Modal con `CandidateForm` en modo alta. Al crear, cierra y refresca el listado. |
| `EditCandidateModal` | `components/candidates/` | Modal con `CandidateForm` en modo edición, precargado con los datos actuales. Al guardar, cierra y actualiza el detalle. |
| `FieldError` | `components/ui/` | Mensaje de error asociado a un campo. |
| `Feedback` | `components/ui/` | Banner de éxito o error tras una operación. El mensaje de éxito permanece hasta la siguiente acción. |
| `LoadingState` | `components/ui/` | Indicador de carga accesible (`role="status"`). |
| `ErrorState` | `components/ui/` | Mensaje de error de carga con botón "Reintentar". |
| `EmptyState` | `components/ui/` | Mensaje cuando no hay candidaturas con los filtros aplicados. |

## 7. Hooks

Cada hook encapsula una operación de datos y expone `data`, `status` (`"loading" | "success" | "error"`), `error` y, cuando procede, las funciones de escritura. Ningún estado se eleva a un contexto global ni se pasa por varias capas de props.

| Hook | Función |
| --- | --- |
| `useCandidates()` | Lee `status`, `stage`, `search` y `page` de la URL y obtiene el listado. Expone `reload`. |
| `useCandidate(id)` | Obtiene una candidatura por ID (GET `/records/:id`). Expone `reload` y `updateRecord`, que refleja los PATCH sin recargar la página. |
| `useNotes(recordId)` | Lista las notas (GET `/records/:id/notes`). `add` y `remove` actualizan la lista localmente tras la respuesta de POST y DELETE. |
| `useFormState(initial)` | Gestiona valores, errores de validación por campo y error general del formulario. Lo usa `CandidateForm`. |

El alta no tiene hook propio: `CreateCandidateModal` llama a `createRecord` (POST) y entrega el registro al listado, que se recarga. La edición llama a `updateRecord` (PUT) desde `EditCandidateModal`, y `useCandidate` refleja el cambio sin recargar la página.

## 8. Requisitos funcionales

### RF-01 — Listado (`/`)

- Obtiene las candidaturas con `GET /records` usando los parámetros de la URL (TK-03, TK-04).
- Muestra nombre completo, puesto, estado y etapa, con las etiquetas de TK-05.
- Cada fila enlaza a `/candidates/[id]` con `next/link`.
- Estados visibles: **cargando** (`LoadingState`), **éxito** (tabla, o `EmptyState` si no hay resultados) y **error** (`ErrorState` con reintento).
- Botón "Nueva candidatura" que abre `CreateCandidateModal`.

### RF-02 — Filtros y búsqueda

- Filtro por estado y filtro por etapa: selectores con la opción "Todos" que elimina el parámetro.
- Búsqueda por nombre o email (parámetro `search`), con retardo de 300 ms.
- Los cambios se reflejan en la URL sin recarga completa. Al recargar la página, el listado muestra el mismo resultado filtrado.

### RF-03 — Detalle (`/candidates/[id]`)

- Obtiene la candidatura con `GET /records/:id` y muestra todos sus campos.
- Enlace al listado que conserva los filtros activos (TK-03), para no perder el contexto.
- Si el ID no existe (404), muestra `not-found` con enlace de vuelta al listado.
- Estados visibles: cargando, éxito y error.

### RF-04 — Cambio de estado y etapa

- `StatusStageControls` envía `PATCH /records/:id` con solo el campo modificado (`status` o `stage`).
- Durante el envío, el control queda deshabilitado y se indica que se está guardando.
- Al responder, el detalle se actualiza con la respuesta de la API y se muestra el feedback de éxito o de error.
- Si falla, el selector vuelve al valor anterior.

### RF-05 — Notas

- Listado con `GET /records/:id/notes`, con los estados cargando, éxito (incluido "Sin notas") y error.
- Alta con `POST /records/:id/notes`. El contenido es obligatorio: no se envían cadenas vacías ni solo espacios.
- Eliminación con `DELETE /records/:id/notes/:note_id`, tras confirmación del usuario.
- Tras cada alta o baja se recarga la lista de notas y el contador de notas del detalle.
- Las notas solo se muestran en el detalle, nunca en el listado (BRIEFING).

### RF-06 — Alta en modal

- Desde el listado, "Nueva candidatura" abre `CreateCandidateModal` con `CandidateForm` vacío.
- Campos obligatorios: nombre completo, email, teléfono, puesto y años de experiencia. Se validan antes del envío: email con formato válido y años de experiencia numéricos, no negativos (se admiten decimales, por ejemplo 2.5).
- LinkedIn y enlace al CV son opcionales. Si se rellenan, deben ser URL válidas.
- Envío con `POST /records`. Durante el envío, el botón se deshabilita.
- Éxito: el modal se cierra, el listado se recarga y aparece un mensaje de confirmación con el nombre de la candidatura creada.
- Error de API: el modal permanece abierto con el mensaje. Si es 422, cada error se asocia a su campo. Los datos introducidos no se pierden.

### RF-07 — Edición en modal

- Desde el detalle, "Editar" abre `EditCandidateModal` precargado con los datos de `GET /records/:id`.
- Misma validación que RF-06.
- Envío con `PUT /records/:id` con el objeto completo.
- Éxito: el modal se cierra y el detalle muestra los datos actualizados con un mensaje de confirmación. No hay recarga completa.
- Error: el modal permanece abierto con el mensaje y los datos introducidos.

### RF-08 — Estado asíncrono

Toda llamada a la API usa `async/await`. Cada operación de lectura tiene al menos tres estados visibles (cargando, éxito, error). Las operaciones de escritura muestran "Guardando…" durante el envío y feedback al terminar. Ninguna operación falla sin mensaje.

## 9. Decisiones pendientes

Ninguna. Decisiones cerradas: stack Next.js (TK-01), tamaño de página 20 (TK-04), altas y ediciones en modal (TK-06), identidad visual del backoffice (TK-08). `CONTEXT.es.md` y `CONTEXT.md` ya reflejan Next.js como excepción aprobada. La traducción a `SPEC.md` está hecha.

## 10. Fuera de alcance

- Autenticación y control de permisos.
- Eliminación de candidaturas (`DELETE /records/:id`).
- Exportación, informes o importación masiva.
- Notificaciones por correo y automatizaciones.
- Internacionalización: la interfaz está solo en español.
- Funciones de IA.

## 11. Criterios de aceptación

- [ ] El listado muestra nombre, puesto, estado (etiqueta) y etapa (etiqueta) de cada candidatura obtenida de `GET /records`.
- [ ] Los filtros de estado y etapa, y la búsqueda, cambian la URL y el listado sin recargar la página.
- [ ] Al recargar una URL con filtros, el listado muestra el mismo resultado filtrado.
- [ ] La paginación muestra el total y permite navegar entre páginas.
- [ ] El detalle carga por ID con `GET /records/:id` y muestra todos los campos del candidato correcto.
- [ ] Desde el detalle se cambia el estado y la etapa con PATCH, y la interfaz refleja el cambio sin recargar.
- [ ] Las notas se listan, se añaden y se eliminan desde el detalle, y la lista se actualiza tras cada operación.
- [ ] Una candidatura se registra con POST desde un modal que valida los campos requeridos antes de enviar.
- [ ] Una candidatura se edita con PUT desde un modal que valida los campos requeridos antes de enviar.
- [ ] El modal se cierra con Escape, atrapa el foco mientras está abierto y devuelve el foco al botón que lo abrió.
- [ ] Cargando, éxito y error son visibles en todas las operaciones asíncronas, incluidas las escrituras.
- [ ] Ningún valor crudo de la API (`in_progress`, `personal_interview`, etc.) aparece en la interfaz.
- [ ] Los tipos de la API están definidos en `types/` y se usan en servicios, hooks y componentes.
- [ ] No hay prop drilling: cada hook gestiona su propio estado.
- [ ] La cabecera, la barra lateral y el pie siguen la identidad visual de TK-08.
- [ ] `npm run build` y `npm run lint` pasan sin errores.

## 12. Calidad y verificación

- Validar cada fase con `npm run lint` y `npm run build`, y con una comprobación manual en el servidor de desarrollo.
- Verificar manualmente los criterios de §11 contra la API real del playground. Las pruebas de escritura crean o modifican datos reales del playground, así que conviene usar candidaturas de prueba identificables y eliminar las notas creadas al terminar.
- Comprobar el comportamiento de error con un ID inexistente y con la red desactivada.
- No se añaden tests automáticos salvo que se soliciten explícitamente (ver `AGENTS.es.md`).

## 13. Plan de trabajo por fases

Cada fase se implementa por separado. Al terminarla se valida, se informa y se espera la aprobación antes de pasar a la siguiente.

| Fase | Objetivo | Depende de | Entregables | Validación |
| --- | --- | --- | --- | --- |
| **F0 — Base documental** | SPEC aprobada y traducida. | — | `SPEC.es.md`, `SPEC.md`, `CONTEXT` sincronizado. | Revisión de enlaces. |
| **F1 — Capa de datos** | Tipos y acceso a la API, sin UI. | F0 | `types/records.ts`, `types/labels.ts`, `services/config.ts`, `services/http.ts`, `services/records.ts`. Errores normalizados (TK-02). | `npm run lint`, `npm run build`. |
| **F2 — Listado** | RF-01, RF-02 y RF-08 en la página `/`. | F1 | `useCandidates`, `CandidateTable`, `CandidateFilters`, `Pagination`, `StatusBadge`, `StageBadge`, `LoadingState`, `ErrorState`, `EmptyState`, `app/page.tsx`. Filtros y búsqueda en la URL (TK-03). | Lint y build. Comprobación manual: filtros, búsqueda, recarga con filtros, paginación, error con la red desactivada. |
| **F3 — Detalle y cambio de estado/etapa** | RF-03 y RF-04. | F1 | `useCandidate`, `CandidateDetail`, `StatusStageControls`, `app/candidates/[id]/page.tsx`, `not-found.tsx`. Enlace de vuelta que conserva los filtros. | Lint y build. Comprobación manual: ID válido, ID inexistente (404), PATCH de estado y etapa. |
| **F4 — Notas** | RF-05. | F3 | `useNotes`, `NotesPanel`, `NoteItem`. Alta, baja con confirmación y actualización local del listado y del contador. | Lint y build. Comprobación manual en el playground con notas de prueba, que se eliminan al terminar. |
| **F5 — Modales de alta y edición** | RF-06, RF-07 y el botón "Nueva candidatura" (TK-06). | F2, F3 | `Modal`, `FieldError`, `Feedback`, `CandidateForm`, `useFormState`, `CreateCandidateModal`, `EditCandidateModal`. Botón "Nueva candidatura" en el listado y "Editar" en el detalle. | Lint y build. Comprobación manual: validación de campos, 422 por campo, Escape, foco atrapado y devuelto, éxito y error. |
| **F6 — Cierre** | Revisar §11 completo y sincronizar documentación. | F2–F5 | README del proyecto (uso y requisitos), SPEC y su traducción si cambian. | Lint y build finales. Recorrido completo de §11 contra la API. |

Orden y dependencias: F1 es la base de todo. F2 y F3 pueden hacerse en cualquier orden. F4 necesita el detalle de F3. F5 necesita el listado (F2) y el detalle (F3).

