# SPEC — Utilidades de inventario y transportistas de TrackFlow

## 1. Resumen y objetivos

| Campo | Definición |
|---|---|
| Producto | Lógica TypeScript para inventario, envíos y transportistas |
| Hito | Fundamentos de Programación |
| Estado | Implementación base completada; cambio de transferencias (DI-04) implementado y verificado con `npm test` y `npm run typecheck` |
| Idioma fuente | Español |
| Briefing de referencia | [`BRIEFING.es.md`](./BRIEFING.es.md) |
| Objetivo | Definir modelos, operaciones de colección y búsqueda, cálculos, agregaciones y validaciones |
| Fuera de alcance | Backend, persistencia, APIs, integraciones reales con transportistas e IA |

La implementación debe ser modular, tipada, predecible y testeable. Las funciones trabajarán con los parámetros recibidos, sin estado global; ordenar no debe mutar arreglos de entrada.

## 2. Decisiones de implementación

### DI-01 — Referencia al transportista

El briefing define `Shipment.carrier: string | null`. La decisión acordada para esta implementación es:

```typescript
carrierId: string | null;
```

El valor referencia `Carrier.id`; será `null` si no hay transportista asignado. No se anidará el objeto `Carrier` en `Shipment`.

**Diferencia documentada respecto del briefing:** se cambia el nombre del campo `carrier` a `carrierId`. Esto evita duplicar en cada envío los datos del transportista y permite resolverlos por ID. La decisión debe mantenerse coherente en tipos, funciones, fixtures, pruebas y README.

La firma del briefing para `findTopCarriers` retorna `{ carrier: string, count: number }`. Para respetar esa forma sin modificar su firma, el campo de resultado `carrier` contendrá el `carrierId`. No se debe inferir el nombre del transportista a partir del ID.

### DI-02 — Herramientas de TypeScript y pruebas

La fase inicial configuró un paquete local dentro de `src/` con Node.js `v24.22.3`, npm `11.11.0`, TypeScript `7.0.2` y Vitest `5.1.2`. Se añadieron `package.json`, `package-lock.json` y `tsconfig.json`, con scripts `typecheck`, `test` y `build:browser`. La validación vigente pasa: `npm test` (7 archivos, 66 pruebas) y `npm run typecheck`.

Se usará **Vitest** para archivos `.test.ts` y **TypeScript (`tsc --noEmit`)** para verificación estática. No se requiere un runtime independiente como `tsx` o `ts-node` para ejecutar pruebas con Vitest. Las versiones indicadas reflejan el entorno verificado; deben actualizarse si cambian las dependencias o el entorno.

### DI-03 — Comportamientos de borde

- Las funciones que retornan promedios devuelven `0` para una colección vacía, evitando `NaN`.
- Los registros completos por estado/categoría incluyen claves sin coincidencias con arrays o conteos en cero, respectivamente.
- `findTopCarriers` retorna `[]` cuando `topN <= 0`; en empates conserva el orden de primera aparición.
- `selectBestCarrier` elige el primer candidato de entrada cuando los costos son iguales.
- Para números sometidos a reglas de rango, los validadores rechazan valores no finitos (`NaN`, `Infinity`, `-Infinity`).
- Para los demás empates en ordenamientos, se conserva el orden relativo de entrada.
- Un `sku` formado solo por espacios se trata como vacío (`validateProduct` aplica `trim()`).

Estas decisiones completan detalles no especificados por el briefing y deben tener pruebas correspondientes.

### DI-04 — Movimientos de transferencia (implementado)

`MovementType` sustituirá `Transfer` por `TransferOut` y `TransferIn`. `InventoryMovement` conserva su estructura y su `id`.

- Cada producto entra al inventario con un movimiento `Inbound` en el almacén que lo recibe.
- Una transferencia genera dos movimientos: `TransferOut` en el almacén que tiene el stock en ese momento, y `TransferIn` en el almacén de destino. Las transferencias encadenadas (A → B → C) se registran igual.
- Ambas patas se enlazan por convención de `id`: `TRF-<número>-OUT` y `TRF-<número>-IN`. Una prueba debe validar el formato y que cada número tenga exactamente una pata de cada tipo, con el mismo `sku` y `quantity`.
- El `timestamp` de `TransferOut` no puede ser posterior al de `TransferIn`.

**Diferencia documentada respecto del briefing:** el briefing define `Transfer` como tipo único. Esta decisión lo sustituye; el briefing no se modifica.

**Limitación:** el enlace depende de un formato de texto. Si aparecen transferencias parciales o simultáneas, se revisará añadir un campo `transferId`.

## 3. Estructura prevista

```text
src/
├── BRIEFING.es.md
├── PLAN.es.md
├── PLAN.md
├── SPEC.es.md
├── SPEC.md
├── README.es.md
├── README.md
├── types/models.ts
├── utils/
│   ├── collections.ts
│   ├── search.ts
│   ├── transformations.ts
│   └── validations.ts
├── tests/
│   ├── fixtures/
│   │   ├── sampleData.ts
│   │   └── bulkData.test.ts
│   ├── types/
│   │   └── models.test.ts
│   └── utils/
│       ├── collections.test.ts
│       ├── search.test.ts
│       ├── transformations.test.ts
│       └── validations.test.ts
├── tsconfig.json
└── tsconfig.browser.json
```

`bulkData.test.ts` está junto a `sampleData.ts` en `tests/fixtures/`. `tsconfig.browser.json` incluye ese fixture para generar los módulos de [`../uis/backoffice/test-utils.html`](../uis/backoffice/test-utils.html).

La ubicación de pruebas podrá adaptarse al runner elegido, manteniéndolas separadas del código de producción. Los fixtures son solo datos de prueba, no datos operativos ni persistencia.

## 4. Requisitos funcionales

### RF-01 — Modelos

`src/types/models.ts` exporta las interfaces y tipos `Product`, `Dimensions`, `ProductCategory`, `WarehouseLocation`, `ProductStatus`, `Shipment`, `Destination`, `Country`, `ShipmentPriority`, `ShipmentStatus`, `Carrier`, `InventoryMovement` y `MovementType`. Estado de implementación: completado y verificado mediante `npm run typecheck`. El tipo `MovementType` se actualizó según DI-04.

Los campos y valores literales deben corresponder al briefing, con la sustitución acordada de `Shipment.carrier` por `Shipment.carrierId: string | null`.

### RF-02 — Operaciones de colecciones

En `src/utils/collections.ts` implementar y exportar:

- `filterProductsByWarehouse(products, warehouse)`.
- `filterProductsByCategory(products, category)`.
- `filterLowStockProducts(products)`, donde `stockQuantity <= minStockThreshold`.
- `sortProductsByStock(products, order)`.
- `sortCarriersByReliability(carriers, order)`.

Los filtros retornan coincidencias; los ordenamientos aceptan `"asc" | "desc"`, devuelven arreglos nuevos y no mutan la entrada.

**Estado de implementación:** las cinco funciones están implementadas en `src/utils/collections.ts`; `npm run typecheck` y las pruebas Vitest pasan.

### RF-03 — Búsquedas

En `src/utils/search.ts` implementar y exportar:

- `findProductBySKU`: búsqueda lineal, SKU case-insensitive; retorna `Product | null`.
- `findShipmentById`: búsqueda lineal por ID; retorna `Shipment | null`.
- `binarySearchProductByWeight`: asume pesos ascendentes; retorna un índice válido o `-1`. Si existen pesos duplicados puede retornar cualquier coincidencia correcta.

**Estado de implementación:** las tres funciones están implementadas en `src/utils/search.ts`; `npm run typecheck` y las pruebas Vitest pasan.

### RF-04 — Costos y selección de transportista

En `src/utils/transformations.ts` implementar y exportar:

- `calculateShippingCost(shipment, product, carrier)`: tarifa base + peso unitario por tarifa/kg y cantidad + distancia por tarifa/km; aplicar recargo sobre el subtotal: Standard 0 %, Express 30 %, Same-day 60 %. Redondear a dos decimales.
- `scoreCarrierForShipment(carrier, shipment, product)`: cobertura de destino 20 puntos; peso admisible 20; prioridad soportada 15; manejo de frágiles 15 según briefing; confiabilidad `onTimeRate * 0.3` hasta 30. Redondear a dos decimales.
- `selectBestCarrier(carriers, shipment, product)`: descartar puntuaciones menores de 50, elegir el menor costo y retornar `{ carrier, score, cost }` o `null`. Para costos iguales elegir el primero de la lista.

La selección calcula una recomendación; no cambia el envío ni asigna `carrierId`.

### RF-05 — Agregaciones y reportes

En `src/utils/transformations.ts` implementar y exportar:

- `countProductsByCategory`: conteo de todas las categorías, incluidas las de valor cero.
- `calculateTotalInventoryValue`: suma de stock por costo unitario, redondeada a dos decimales.
- `calculateAverageShipmentDistance`: media de distancias, redondeada a dos decimales; arreglo vacío retorna `0`.
- `groupShipmentsByStatus`: todos los estados como claves y listas de envíos, vacías si no hay coincidencias.
- `findTopCarriers`: contar `carrierId` no nulos, ordenar por cantidad descendente, resolver empates por primera aparición, limitar a `topN`. El campo de salida `carrier` contiene el ID, según DI-01.

**Estado de implementación:** las ocho funciones de costos, selección y agregación están implementadas en `src/utils/transformations.ts`; `npm run typecheck` y las pruebas Vitest pasan.

### RF-06 — Validaciones

En `src/utils/validations.ts` implementar y exportar `validateProduct`, `validateShipment` y `validateCarrier`. Cada función retorna `{ valid, errors }`, con `valid === true` si y solo si `errors` está vacío.

Reglas de `Product`:
- `sku` no vacío.
- `weightKg > 0` y `weightKg <= 100`.
- Cada dimensión `> 0` y `<= 200`.
- `stockQuantity >= 0`, `minStockThreshold >= 0`.
- `unitCostUSD > 0`.

Reglas de `Shipment`:
- `quantity > 0`.
- `declaredValueUSD > 0`.
- `destination.distanceKm >= 0`.
- `carrierId` admite `null`; no se requiere comprobar existencia del ID porque el briefing no define acceso a un registro de transportistas.

Reglas de `Carrier`:
- Tarifas base, por kg y por km `>= 0`.
- `avgDeliveryDays > 0`.
- `onTimeRate` entre 0 y 100, inclusive.
- `maxWeightKg > 0`.
- `operatesIn` contiene al menos un país.

Los mensajes serán descriptivos y consistentes; no se exige texto literal porque el briefing no fija sus frases. La validación debe recopilar errores y no detenerse en el primero.

**Estado de implementación:** `validateProduct`, `validateShipment` y `validateCarrier` están implementadas en `src/utils/validations.ts`. Rechazan números no finitos y recopilan errores; `npm run typecheck` y las pruebas Vitest pasan.

### RF-07 — Fixtures y pruebas automatizadas

Crear `src/tests/fixtures/sampleData.ts` con los ejemplos del briefing, tipados mediante los modelos exportados y adaptados a `carrierId`. Crear pruebas Vitest para todas las funciones y reglas anteriores. Mantener fixtures independientes de producción y no mutarlos desde pruebas.

Las pruebas deben cubrir, según corresponda: arreglo vacío, valores encontrados/no encontrados, SKU con diferente capitalización, límites inclusivos, valores inválidos y no finitos, peso duplicado, recargos, filtro de elegibilidad, desempates, IDs nulos, `topN` no positivo y no mutación.

**Estado de implementación:** fixtures tipados en `src/tests/fixtures/sampleData.ts` y 66 pruebas distribuidas en siete archivos Vitest. `npm test` pasa (7 archivos, 66 pruebas) y `npm run typecheck` pasa. Los datos de ejemplo ampliados (`bulkProducts`, `bulkCarriers`, `bulkShipments`, `bulkMovements`) están en `sampleData.ts` y sus vínculos se comprueban en `bulkData.test.ts`.

### RF-08 — Documentación

Crear `src/README.es.md` y `src/README.md`, siendo la versión inglesa traducción fiel. Documentar estructura, imports, comandos reales para pruebas y typecheck, fixtures, límites y diferencias respecto al briefing. No afirmar que comandos o pruebas están disponibles hasta verificarlos.

**Estado de implementación:** completado. Los README del módulo documentan alcance, comandos, herramientas, utilidades, fixtures y diferencias respecto al briefing. Verificación registrada: `npm test` (7 archivos, 66 pruebas aprobadas) y `npm run typecheck` (aprobado). La página de pruebas del backoffice consume estos módulos: [`../uis/backoffice/SPEC.es.md`](../uis/backoffice/SPEC.es.md).

## 5. Criterios de aceptación

### AC-01 — Modelos

- [x] Todas las interfaces y tipos de RF-01 están exportados y pueden importarse sin errores.
- [x] `Shipment` expone `carrierId: string | null`, sin conservar adicionalmente `carrier`.
- [x] Los demás campos y tipos literales se alinean con el briefing.

### AC-02 — Colecciones y búsqueda

- [x] Cada filtro devuelve solo coincidencias y maneja colecciones vacías.
- [x] Cada ordenamiento funciona ascendente y descendente y conserva intacta la entrada.
- [ ] Búsqueda de SKU ignora capitalización; búsquedas fallidas devuelven `null` o `-1` según la firma.
- [ ] La búsqueda binaria retorna una coincidencia correcta en arreglos de uno o más elementos, incluyendo duplicados.

### AC-03 — Transformaciones

- [ ] Los componentes de costo y recargos coinciden con RF-04 y el resultado monetario se redondea a dos decimales.
- [ ] Cada criterio del scoring y sus pesos se cubren con pruebas; resultado redondeado a dos decimales.
- [ ] La selección descarta score `< 50`, minimiza el costo, desempata según DI-03 y retorna `null` si no hay candidato.
- [ ] Los agregados incluyen claves/estados vacíos según RF-05 y aplican los redondeos indicados.
- [ ] `findTopCarriers` ignora IDs nulos, respeta `topN`, desempata de forma estable y retorna IDs bajo la propiedad `carrier`.

### AC-04 — Validaciones

- [ ] Cada regla de validación tiene al menos un caso válido y uno inválido.
- [x] Se prueban límites inclusivos y valores no finitos.
- [x] Validación correcta retorna `{ valid: true, errors: [] }`; inválida reporta errores y `valid: false`.

### AC-05 — Pruebas y configuración

- [x] La configuración usa Node.js/npm compatibles con la versión elegida de Vitest; las versiones quedan documentadas.
- [x] Hay un comando verificable para ejecutar Vitest y otro para `tsc --noEmit`.
- [ ] Las pruebas cubren todas las funciones, los casos borde de RF-07 y la inmutabilidad de arreglos.
- [x] Ambos comandos se ejecutan correctamente en el entorno declarado.

### AC-06 — Documentación y alcance

- [ ] Existen `src/README.es.md` y `src/README.md`, alineados entre sí.
- [ ] Se documenta explícitamente la diferencia `carrier` → `carrierId` y el ID devuelto por `findTopCarriers`.
- [x] Las decisiones de borde están identificadas como decisiones de esta implementación, no como texto original del briefing.
- [ ] La documentación deja claro que no hay persistencia, backend ni conexión real con transportistas.
- [x] El briefing original no se modifica para ocultar diferencias de implementación.

## 6. Guía de calidad

- Mantener módulos pequeños, con responsabilidades únicas y exports explícitos.
- Usar parámetros y retornos tipados; preferir constantes o tipos derivados para evitar duplicar listas de estados/categorías.
- Mantener las funciones puras, deterministas y sin efectos laterales.
- Ordenar copias, no entradas; usar fixtures frescos o copias cuando una prueba necesite mutar datos.
- Usar Vitest para pruebas y `tsc --noEmit` para tipos; son verificaciones complementarias.
- Evitar reglas adicionales no acordadas y documentar toda desviación justificada del briefing.
