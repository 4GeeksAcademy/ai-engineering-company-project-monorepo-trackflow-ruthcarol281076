# TrackFlow — modelos y utilidades TypeScript

Paquete educativo privado con modelos de dominio y funciones puras para inventario, envíos y transportistas. No es un backend ni está conectado a APIs, transportistas reales o persistencia. El dashboard `uis/backoffice/index.html` no lo usa. La página de pruebas [`../uis/backoffice/test-utils.html`](../uis/backoffice/test-utils.html) sí ejecuta estas funciones en el navegador.

## Requisitos y comandos

Se requiere Node.js y npm. El paquete se configura localmente en esta carpeta (`src/`):

```bash
cd src
npm ci
npm test
npm run typecheck
npm run build:browser
```

- `npm test` ejecuta las pruebas una vez con Vitest.
- `npm run typecheck` ejecuta `tsc --noEmit` sobre utilidades, modelos y pruebas.
- `npm run build:browser` genera `uis/backoffice/js/` para [`test-utils.html`](../uis/backoffice/README.es.md).

Versiones registradas en la configuración verificada: Node.js `24.22.3`, npm `11.11.0`, TypeScript `7.0.2` y Vitest `5.1.2`.

## Estructura

```text
src/
├── types/models.ts
├── utils/
│   ├── collections.ts
│   ├── search.ts
│   ├── transformations.ts
│   └── validations.ts
├── tests/
│   ├── fixtures/sampleData.ts   # incluye los datos bulk*
│   ├── fixtures/bulkData.test.ts
│   ├── types/models.test.ts
│   └── utils/*.test.ts
├── package.json
├── tsconfig.json
└── tsconfig.browser.json
```

Los fixtures son datos tipados de prueba, separados del código de producción; no representan información operativa real. `bulkProducts`, `bulkCarriers`, `bulkShipments` y `bulkMovements` alimentan [`test-utils.html`](../uis/backoffice/test-utils.html) tras `npm run build:browser`.

## Funcionalidad exportada

- **Colecciones** (`utils/collections.ts`): `filterProductsByWarehouse`, `filterProductsByCategory`, `filterLowStockProducts`, `sortProductsByStock` y `sortCarriersByReliability`. Los ordenamientos devuelven arreglos nuevos.
- **Búsquedas** (`utils/search.ts`): `findProductBySKU` (SKU sin distinguir mayúsculas), `findShipmentById` y `binarySearchProductByWeight` (requiere productos ordenados por peso ascendente).
- **Transformaciones** (`utils/transformations.ts`): `calculateShippingCost`, `scoreCarrierForShipment`, `selectBestCarrier`, `countProductsByCategory`, `calculateTotalInventoryValue`, `calculateAverageShipmentDistance`, `groupShipmentsByStatus`, `findTopCarriers`, `calculateWarehouseStock` y `createTransferMovements` (genera el par `TransferOut`/`TransferIn` y rechaza transferencias sin stock en origen).
- **Validaciones** (`utils/validations.ts`): `validateProduct`, `validateShipment` y `validateCarrier`, que devuelven `{ valid, errors }` y acumulan los errores detectados. `validateTransferLegs` comprueba el formato `TRF-<número>-OUT`/`-IN` y el emparejamiento de patas.

Ejemplo de importación desde otro módulo TypeScript dentro del paquete:

```typescript
import { findProductBySKU } from "./utils/search.js";
import { validateProduct } from "./utils/validations.js";
```

El sufijo `.js` es intencional en imports ESM con `NodeNext`; TypeScript resuelve los archivos `.ts` correspondientes.

## Diferencias y límites

- El briefing nombra `Shipment.carrier`; el modelo acordado usa `carrierId: string | null`, que referencia `Carrier.id`. No guarda un objeto transportista embebido.
- `findTopCarriers` conserva la forma de resultado `{ carrier, count }`, pero `carrier` contiene el ID del transportista, no su nombre.
- La selección de transportista calcula una recomendación; no asigna ni modifica el envío.
- Las validaciones son lógica de dominio local. No verifican referencias contra una base de datos ni reemplazan validaciones de un futuro backend.
- El paquete no implementa API, almacenamiento, autenticación, integración de transportistas ni funciones de IA.

Consulta [`SPEC.es.md`](./SPEC.es.md) para los requisitos y decisiones completas, y [`PLAN.es.md`](./PLAN.es.md) para fases y estado de verificación.

## Estado de validación

Última validación registrada: `npm test` — 7 archivos y 66 pruebas aprobados; `npm run typecheck` — aprobado. Vuelve a ejecutar ambos comandos después de cualquier cambio.
