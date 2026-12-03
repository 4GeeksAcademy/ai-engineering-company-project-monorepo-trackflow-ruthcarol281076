# PLAN — Implementación de modelos y utilidades de TrackFlow

## 1. Propósito y estado

Este plan organiza el trabajo descrito en [`BRIEFING.es.md`](./BRIEFING.es.md) y especificado en [`SPEC.es.md`](./SPEC.es.md). Es un plan de ejecución, no evidencia de que el código, las pruebas o las herramientas ya estén implementados.

**Estado inicial verificado antes de la fase 1:** `src/types/models.ts` contenía modelos sin exportaciones explícitas y `src/utils/` no contenía las utilidades requeridas. No había configuración de TypeScript o pruebas para `src/`, y Node.js/npm no estaban disponibles en el terminal.

**Avance actual:** fases 1 a 6 completadas. Modelos, utilidades, fixtures y documentación bilingüe del módulo están implementados, incluido el cambio de transferencias (DI-04). Validación final: `npm test` (7 archivos, 66 pruebas aprobadas) y `npm run typecheck` (aprobado).

## 2. Decisiones acordadas y buenas prácticas

- `Shipment` usará `carrierId: string | null`, no un objeto anidado `Carrier` ni el campo `carrier` del briefing. El ID referencia `Carrier.id` y evita duplicar información que podría cambiar.
- Para pruebas se recomienda **Vitest** y para análisis estático **TypeScript con `tsc --noEmit`**. No se añadirá un runtime de TypeScript separado: Vitest puede ejecutar las pruebas `.ts`.
- Las pruebas y fixtures estarán separados de las utilidades de producción.
- Las funciones serán deterministas y no mutarán arreglos de entrada; los ordenamientos operarán sobre copias.
- Las diferencias y decisiones no definidas por el briefing se documentarán en la SPEC y en el README del módulo. No se presentarán como requisitos originales.

## 3. Fases de trabajo

### Fase 1 — Preparar herramientas y configuración

1. Usar un entorno con una versión de Node.js compatible con la versión de Vitest elegida y con npm.
2. Definir el alcance del paquete de herramientas (preferentemente acotado a `src/`, sin cambiar la configuración de los frontends estáticos).
3. Añadir TypeScript y Vitest como dependencias de desarrollo, una configuración TypeScript para el código y pruebas, y scripts claros para pruebas y typecheck.
4. Confirmar que los comandos funcionan en un entorno limpio y documentar las versiones utilizadas.

**Buenas prácticas:** mantener la instalación limitada al módulo educativo cuando sea posible, fijar dependencias mediante lockfile y evitar incorporar a la vez runners redundantes.

### Fase 2 — Completar los modelos (completada)

1. Exportar las interfaces y tipos de `src/types/models.ts`.
2. Cambiar el campo del envío a `carrierId: string | null`.
3. Mantener el resto de campos, categorías, estados y valores literales alineados con el briefing.
4. Revisar que los tipos puedan importarse desde todos los módulos sin dependencias circulares.

**Criterio de salida:** los modelos representan las decisiones aprobadas y pasan el typecheck.

### Fase 3 — Implementar utilidades (completada)

Implementar y exportar las funciones públicas en archivos separados por responsabilidad:

1. `src/utils/collections.ts`: filtros y ordenamientos de productos y transportistas.
2. `src/utils/search.ts`: búsquedas lineales y binaria.
3. `src/utils/transformations.ts`: costos, scoring, selección, agregaciones y agrupamiento.
4. `src/utils/validations.ts`: validadores de producto, envío y transportista.

**Buenas prácticas:** usar tipos explícitos, evitar estado global, cubrir arreglos vacíos, copiar antes de ordenar, no ocultar datos inválidos con coerciones y respetar el redondeo requerido. No añadir reglas de negocio distintas a las de la SPEC sin acuerdo explícito.

### Fase 4 — Preparar fixtures y pruebas (completada)

1. Crear fixtures tipados reutilizables en `src/tests/fixtures/sampleData.ts`, basados en los datos del briefing y adaptados a `carrierId`.
2. Crear pruebas de Vitest para cada función requerida.
3. Incluir casos normales, colecciones vacías, elementos no encontrados, límites inclusivos, valores no finitos, recargos, transportistas no aptos, empates y ausencia de asignación.
4. Comprobar expresamente que las funciones de ordenamiento no alteran los arreglos originales.

**Buenas prácticas:** hacer que cada prueba describa un comportamiento observable; evitar que las pruebas dependan del orden de ejecución o modifiquen fixtures compartidos.

### Fase 5 — Documentar y validar (completada)

1. Crear `src/README.es.md` y `src/README.md` como traducción fiel.
2. Documentar estructura, comandos de test/typecheck, ubicación de fixtures, límites del módulo y diferencias frente al briefing; en especial `carrier` → `carrierId` y el significado del campo `carrier` devuelto por `findTopCarriers`.
3. Ejecutar las pruebas específicas y `tsc --noEmit`.
4. Revisar consistencia entre la SPEC, README, tipos y resultados de pruebas.

**Criterio de salida:** no se documenta como cumplida una validación que no se haya ejecutado; se reportan herramientas, comandos y resultados reales.

**Resultado de esa fase:** se crearon `src/README.es.md` y `src/README.md`; entonces `npm test` aprobó 46 pruebas en 5 archivos. El recuento vigente (7 archivos, 66 pruebas) está en el avance actual.

### Fase 6 — Transferencias de inventario (completada, DI-04)

1. Sustituir `Transfer` por `TransferOut` y `TransferIn` en `MovementType` de `src/types/models.ts`, sin cambiar la estructura de `InventoryMovement`.
2. Añadir en `validations.ts` la comprobación del formato `TRF-<número>-OUT`/`-IN` y del emparejamiento de patas.
3. Añadir en `transformations.ts` la función que genera el par de movimientos y el cálculo de stock por almacén.
4. Actualizar `src/tests/fixtures/sampleData.ts` y añadir pruebas para el formato, el emparejamiento y el stock por almacén.
5. Actualizar READMEs (es/en), `src/SPEC` y `CONTEXT`, y dejar constancia de la diferencia con el briefing.
6. Verificar con `npm test` y `npm run typecheck`, y regenerar `uis/backoffice/js/` con `npm run build:browser`.

**Criterio de salida:** los movimientos de ejemplo cumplen las reglas de DI-04 y las pruebas las cubren. El briefing sigue usando `Transfer`; la diferencia queda documentada en DI-04.

## 4. Dependencias y bloqueos

- **Bloqueo de entorno resuelto:** Node.js y npm están disponibles, las dependencias locales están instaladas, y Vitest ya ejecuta las 66 pruebas con éxito.
- Los cambios de modelo preceden a utilidades y fixtures porque estos dependen de las interfaces exportadas.
- Las pruebas dependen de que se haya elegido/configurado el runner.
- La documentación final debe reflejar el comportamiento implementado y las pruebas realmente ejecutadas.

## 5. Entregables

- `src/types/models.ts` con tipos exportados y `Shipment.carrierId`.
- Utilidades en `src/utils/collections.ts`, `search.ts`, `transformations.ts` y `validations.ts`.
- Configuración de TypeScript/Vitest y comandos de desarrollo acordados.
- Fixtures y pruebas automatizadas bajo `src/tests/`.
- `src/README.es.md` y `src/README.md`.
- Resultados reportados de pruebas y typecheck.
