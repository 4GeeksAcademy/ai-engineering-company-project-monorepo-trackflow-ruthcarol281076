# Registro de pruebas — Talent Pipeline Tracker (TrackFlow)

Registro de pruebas del frontend de People & Talent. Incluye las pruebas automatizadas (comandos del proyecto) y las pruebas manuales realizadas en el navegador. No marques una comprobación como aprobada solo por inspección del código.

## Cómo ejecutar

Desde `uis/talent-pipeline-tracker`:

```bash
npm install
npm run dev
```

Abre `http://localhost:3000/` (o la URL de desarrollo). La variable `NEXT_PUBLIC_API_URL` debe estar en `.env.local` y apuntar a la API del playground.

Para las pruebas automatizadas:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Registro de sesión

- Fecha: 30/11/2026.
- Persona que prueba: ruthcarol281076.
- Navegador y versión: Google Chrome 157.0.8103.40 (Official Build) (64 bits).
- Sistema operativo/dispositivo: Windows 11 Pro 25H2; DESKTOP-HS0JD35, Intel(R) Core(TM) i5-1035G1 CPU @ 1.00GHz (1.19 GHz), RAM 16,0 GB (15,8 GB utilizables).
- URL utilizada (pública de desarrollo): `https://fluffy-halibut-vq5wvjrrxrqcpjj-3000.app.github.dev/`.
- Entorno: Node 22, Next.js 16.4.6, React 19.3.0, TypeScript y API del playground.
- Resultado global: pruebas automatizadas superadas y pruebas manuales de F2 a F6 aprobadas, incluido el recorrido de §11 y la comprobación visual (sección 6). Quedan pendientes las pruebas automatizadas de interfaz, que no están implementadas.

**Criterio de resultado:** marca cada caso como `☐ Pendiente`, `☐ Aprobado`, `☐ Fallido` o `☐ No aplica`. Anota en la tabla de cada sección qué pasó realmente. No uses datos personales reales.

---

## 1. Pruebas automatizadas — A-01 a A-03

1.1- [ `☐ Aprobado` ] `npm run lint`: ESLint sobre todo el código, con las reglas de Next.js y React Hooks, sin errores.
1.2- [ `☐ Aprobado` ] `npx tsc --noEmit`: comprobación de tipos TypeScript de todo el proyecto, sin errores.
1.3- [ `☐ Aprobado` ] `npm run build`: compilación de producción y generación de rutas `/`, `/candidates/[id]` y `/_not-found`.

**Resultado/evidencia:**

| Comando | Resultado | Evidencia o incidencia |
|---|---|---|
| `npm run lint` | | Sin errores |
| `npx tsc --noEmit` | | Sin errores |
| `npm run build` | | Compilado y rutas generadas |

## 2. Listado de candidaturas (`/`) — RF-01 a RF-04

2.1- [ `☐ Aprobado` ] La página `/` muestra nombre, puesto, estado y etapa de cada candidatura.
2.2- [ `☐ Aprobado` ] La paginación carga los registros de la página indicada.
2.3- [ `☐ Aprobado` ] Filtrar por estado cambia la URL a query parameters y filtra sin recargar la página.
2.4- [ `☐ Aprobado` ] Filtrar por etapa cambia la URL a query parameters y filtra sin recargar la página.
2.5- [ `☐ Aprobado` ] La búsqueda por nombre o email filtra sin recargar la página.
2.6- [ `☐ Aprobado` ] Recargar el navegador con filtros activos mantiene filtros y página desde la URL.
2.7- [ `☐ Aprobado` ] El enlace de vuelta desde el detalle conserva filtros y página.
2.8- [ `☐ Aprobado` ] El aviso de éxito tras un alta desaparece al cambiar de filtro o de página.

**Resultado/evidencia:**

| Caso | Resultado | Evidencia o incidencia |
|---|---|---|
| Renderizado y paginación | Aprobado | Nombre, puesto, estado y etapa en español; total y paginación correctos. |
| Filtros por estado y etapa | Aprobado | Los filtros cambian la URL y el listado sin recargar. |
| Búsqueda por nombre o email | Aprobado | Búsqueda por nombre y por email confirmada (M-05). |
| Recarga y vuelta desde el detalle | Aprobado | Filtros y página se conservan. |
| Aviso tras alta | Aprobado | El aviso desaparece al cambiar de filtro o de página. |

## 3. Detalle de candidatura (`/candidates/[id]`) — RF-02, RF-03

3.1- [ `☐ Aprobado` ] El detalle muestra nombre, email, teléfono, puesto, LinkedIn, CV, años de experiencia, estado, etapa y fecha de aplicación.
3.2- [ `☐ Aprobado` ] Un ID inexistente muestra la página "Candidatura no encontrada".
3.3- [ `☐ Aprobado` ] Cambiar estado y etapa desde el detalle muestra feedback de guardado (éxito o error) y actualiza los datos.
3.4- [ `☐ Aprobado` ] El aviso de la candidatura desaparece tras un PATCH de estado o etapa.

**Resultado/evidencia:**

| Caso | Resultado | Evidencia o incidencia |
|---|---|---|
| Datos completos | Aprobado | Campos del candidato correcto para el ID. |
| ID inexistente | Aprobado | Muestra "Candidatura no encontrada". |
| Cambio de estado y etapa | Aprobado | Feedback de guardado y datos actualizados. |
| Aviso tras PATCH | Aprobado | El aviso desaparece tras el PATCH. |

## 4. Notas internas — RF-05

4.1- [ `☐ Aprobado` ] Añadir una nota la muestra arriba y sube el contador.
4.2- [ `☐ Aprobado` ] Una nota vacía o solo con espacios muestra el mensaje de validación y no se envía.
4.3- [ `☐ Aprobado` ] "Eliminar" seguido de "Cancelar" conserva la nota.
4.4- [ `☐ Aprobado` ] "Eliminar" seguido de "Sí, eliminar" quita la nota y baja el contador.
4.5- [ `☐ Aprobado` ] Añadir o eliminar una nota retira el aviso visible.

**Resultado/evidencia:**

| Caso | Resultado | Evidencia o incidencia |
|---|---|---|
| Alta de nota y contador | Aprobado | La nota aparece arriba y el contador sube. |
| Validación de nota vacía | Aprobado | Mensaje de validación; no se envía. |
| Baja con cancelar y con confirmación | Aprobado | "Cancelar" conserva la nota; "Sí, eliminar" la quita. |
| Aviso tras nota | Aprobado | El aviso desaparece al añadir o eliminar una nota. |

## 5. Alta y edición en modal — RF-06, RF-07

5.1- [ `☐ Aprobado` ] El alta con campos obligatorios vacíos muestra errores por campo y no envía.
5.2- [ `☐ Aprobado` ] Un email sin formato válido muestra el mensaje de validación.
5.3- [ `☐ Aprobado` ] Texto en años de experiencia muestra el mensaje de validación.
5.4- [ `☐ Aprobado` ] Una URL mal formada en LinkedIn o CV muestra el mensaje de validación.
5.5- [ `☐ Aprobado` ] Un alta correcta cierra el modal, muestra la nueva candidatura en el listado y muestra el aviso.
5.6- [ `☐ Aprobado` ] "Editar" abre el formulario precargado con los datos actuales.
5.7- [ `☐ Aprobado` ] Una edición correcta refleja los cambios en el detalle y muestra "Candidatura actualizada.".
5.8- [ `☐ Aprobado` ] Escape cierra el modal y devuelve el foco al botón que lo abrió; el foco queda dentro del modal mientras está abierto.
5.9- [ `☐ Aprobado` ] Con la red en Slow 3G (DevTools, pestaña Network), Escape y × no cierran el modal mientras hay un envío en curso; la × aparece deshabilitada. Al terminar la petición, el modal se cierra.
5.10- [ `☐ Aprobado` ] Los años de experiencia aceptan decimales, por ejemplo `2.5`.

**Resultado/evidencia:**

| Caso | Resultado | Evidencia o incidencia |
|---|---|---|
| Validación de alta | | |
| Alta correcta y aviso | | |
| Edición precargada y correcta | | |
| Escape y foco | | |
| Cierre bloqueado durante el envío | | |
| Validación de alta | Aprobado | Campos obligatorios, email, años de experiencia y URL validados por campo. |
| Alta correcta y aviso | Aprobado | El listado muestra la nueva candidatura con su aviso. |
| Edición precargada y correcta | Aprobado | Formulario precargado; cambios en el detalle y aviso "Candidatura actualizada.". |
| Escape y foco | Aprobado | Escape cierra; el foco queda dentro y vuelve al botón que abrió el modal. |
| Cierre bloqueado durante el envío | Aprobado | Verificado con Slow 3G: Escape y × no cierran hasta terminar. |
| Años decimales | Aprobado | `2.5` aceptado. |

## 6. Recorrido de §11 y comprobación visual — criterios 11 a 13

6.1- [ `☐ Aprobado` ] Con DevTools en Slow 3G, cada operación asíncrona muestra su estado de carga; con la red desactivada, una acción muestra un error claro.
6.2- [ `☐ Aprobado` ] Ningún valor crudo de la API (`in_progress`, `personal_interview`, etc.) aparece en la interfaz.
6.3- [ `☐ Aprobado` ] La cabecera, la barra lateral y el pie son equivalentes visualmente a los del backoffice (referencia: `uis/flip7-2-DESIGN.md`).
6.4- [ `☐ Aprobado` ] Con una ventana de unos 390 px, la barra lateral se comporta igual que en el backoffice.

**Resultado/evidencia:**

| Caso | Resultado | Evidencia o incidencia |
|---|---|---|
| Estados de carga y error | Aprobado | Carga visible con Slow 3G; error visible con la red desactivada. |
| Valores crudos de la API | Aprobado | Solo se muestran etiquetas en español. |
| Cabecera, barra lateral y pie | Aprobado | Logo, altura, colores, tipografía, navegación activa y pie coinciden con el backoffice. |
| Responsive | Aprobado | Mismo comportamiento de la barra lateral a 390 px. |

## Incidencias encontradas

- Ninguna incidencia abierta en el registro actual. Las incidencias de F2 a F5 se corrigieron durante la implementación y se validaron en el navegador.

## Resumen de la sesión

- Pruebas automatizadas: lint, typecheck y build superados (A-01 a A-03).
- Pruebas manuales: listado, detalle, notas, alta y edición en modal aprobadas según la validación de la persona que prueba; recorrido de §11 y comprobación visual (sección 6) aprobados.
- Pendiente: pruebas automatizadas de interfaz (end-to-end y unitarias), no implementadas. Se añadirán solo si se solicitan.
