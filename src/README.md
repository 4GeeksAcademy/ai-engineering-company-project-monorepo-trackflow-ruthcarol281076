# TrackFlow — TypeScript models and utilities

A private educational package with domain models and pure functions for inventory, shipments, and carriers. It is not a backend and is not connected to APIs, real carriers, or persistence. The `uis/backoffice/index.html` dashboard does not use it. The test page [`../uis/backoffice/test-utils.html`](../uis/backoffice/test-utils.html) does run these functions in the browser.

## Requirements and commands

Node.js and npm are required. The package is configured locally in this directory (`src/`):

```bash
cd src
npm ci
npm test
npm run typecheck
npm run build:browser
```

- `npm test` runs the tests once with Vitest.
- `npm run typecheck` runs `tsc --noEmit` on utilities, models, and tests.
- `npm run build:browser` generates `uis/backoffice/js/` for [`test-utils.html`](../uis/backoffice/README.md).

Versions recorded in the verified configuration: Node.js `24.22.3`, npm `11.11.0`, TypeScript `7.0.2`, and Vitest `5.1.2`.

## Structure

```text
src/
├── types/models.ts
├── utils/
│   ├── collections.ts
│   ├── search.ts
│   ├── transformations.ts
│   └── validations.ts
├── tests/
│   ├── fixtures/sampleData.ts   # includes the bulk* data
│   ├── fixtures/bulkData.test.ts
│   ├── types/models.test.ts
│   └── utils/*.test.ts
├── package.json
├── tsconfig.json
└── tsconfig.browser.json
```

Fixtures are typed test data, separate from production code; they do not represent real operational information. `bulkProducts`, `bulkCarriers`, `bulkShipments`, and `bulkMovements` feed [`test-utils.html`](../uis/backoffice/test-utils.html) after `npm run build:browser`.

## Exported functionality

- **Collections** (`utils/collections.ts`): `filterProductsByWarehouse`, `filterProductsByCategory`, `filterLowStockProducts`, `sortProductsByStock`, and `sortCarriersByReliability`. Sorting returns new arrays.
- **Search** (`utils/search.ts`): `findProductBySKU` (case-insensitive SKU), `findShipmentById`, and `binarySearchProductByWeight` (requires products sorted by ascending weight).
- **Transformations** (`utils/transformations.ts`): `calculateShippingCost`, `scoreCarrierForShipment`, `selectBestCarrier`, `countProductsByCategory`, `calculateTotalInventoryValue`, `calculateAverageShipmentDistance`, `groupShipmentsByStatus`, `findTopCarriers`, `calculateWarehouseStock`, and `createTransferMovements` (builds the `TransferOut`/`TransferIn` pair and rejects transfers without stock at the origin).
- **Validation** (`utils/validations.ts`): `validateProduct`, `validateShipment`, and `validateCarrier`, which return `{ valid, errors }` and collect detected errors. `validateTransferLegs` checks the `TRF-<number>-OUT`/`-IN` format and leg pairing.

Example imports from another TypeScript module within the package:

```typescript
import { findProductBySKU } from "./utils/search.js";
import { validateProduct } from "./utils/validations.js";
```

The `.js` suffix is intentional for ESM imports with `NodeNext`; TypeScript resolves the corresponding `.ts` files.

## Differences and limitations

- The briefing names `Shipment.carrier`; the agreed model uses `carrierId: string | null`, referencing `Carrier.id`. It does not store an embedded carrier object.
- `findTopCarriers` preserves the `{ carrier, count }` result shape, but `carrier` contains the carrier ID, not its name.
- Carrier selection calculates a recommendation; it does not assign or modify the shipment.
- Validation is local domain logic. It does not check references against a database or replace validation in a future backend.
- The package does not implement an API, storage, authentication, carrier integration, or AI features.

See [`SPEC.es.md`](./SPEC.es.md) for full requirements and decisions, and [`PLAN.es.md`](./PLAN.es.md) for phases and verification status.

## Validation status

Last recorded validation: `npm test` — 7 files and 66 tests passed; `npm run typecheck` — passed. Run both commands again after any changes.
