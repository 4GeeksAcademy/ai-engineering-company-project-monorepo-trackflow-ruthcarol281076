# SPEC — TrackFlow Inventory and Carrier Utilities

## 1. Summary and goals

| Field | Definition |
|---|---|
| Product | TypeScript logic for inventory, shipments, and carriers |
| Milestone | Programming Fundamentals |
| Status | Base implementation complete; transfer change (DI-04) implemented and verified with `npm test` and `npm run typecheck` |
| Source language | Spanish |
| Reference briefing | [`BRIEFING.es.md`](./BRIEFING.es.md) |
| Goal | Define models, collection and search operations, calculations, aggregations, and validation |
| Out of scope | Backend, persistence, APIs, real carrier integrations, and AI |

The implementation must be modular, typed, predictable, and testable. Functions operate on their parameters without global state; sorting must not mutate input arrays.

## 2. Implementation decisions

### DI-01 — Carrier reference

The briefing defines `Shipment.carrier: string | null`. The agreed decision for this implementation is:

```typescript
carrierId: string | null;
```

The value references `Carrier.id`; it is `null` when no carrier is assigned. A `Carrier` object will not be nested inside `Shipment`.

**Documented difference from the briefing:** the field is renamed from `carrier` to `carrierId`. This avoids duplicating carrier data on every shipment and allows resolving it by ID. Keep this decision consistent in types, functions, fixtures, tests, and the README.

The briefing's `findTopCarriers` signature returns `{ carrier: string, count: number }`. To keep that shape without changing the signature, the result's `carrier` field contains the `carrierId`. Do not infer a carrier name from the ID.

### DI-02 — TypeScript and test tools

The initial phase configured a local package under `src/` with Node.js `v24.22.3`, npm `11.11.0`, TypeScript `7.0.2`, and Vitest `5.1.2`. `package.json`, `package-lock.json`, and `tsconfig.json` were added, with `typecheck`, `test`, and `build:browser` scripts. Current validation passes: `npm test` (7 files, 66 tests) and `npm run typecheck`.

Use **Vitest** for `.test.ts` files and **TypeScript (`tsc --noEmit`)** for static checking. A separate runtime such as `tsx` or `ts-node` is not required to run tests with Vitest. The listed versions reflect the verified environment and must be updated if dependencies or the environment change.

### DI-03 — Edge-case behavior

- Functions returning averages return `0` for an empty collection, avoiding `NaN`.
- Complete records by status/category include keys without matches, with empty arrays or zero counts respectively.
- `findTopCarriers` returns `[]` when `topN <= 0`; ties preserve order of first appearance.
- `selectBestCarrier` chooses the first input candidate when costs are equal.
- Validators reject non-finite values (`NaN`, `Infinity`, `-Infinity`) for numeric fields subject to range rules.
- Other sorting ties preserve relative input order.
- A `sku` containing only spaces is treated as empty (`validateProduct` applies `trim()`).

These decisions fill in details not specified by the briefing and must have corresponding tests.

### DI-04 — Transfer movements (implemented)

`MovementType` will replace `Transfer` with `TransferOut` and `TransferIn`. `InventoryMovement` keeps its structure and its `id`.

- Each product enters inventory with an `Inbound` movement in the warehouse that receives it.
- A transfer produces two movements: `TransferOut` in the warehouse holding the stock at that moment, and `TransferIn` in the destination warehouse. Chained transfers (A → B → C) are recorded the same way.
- Both legs are linked by an `id` convention: `TRF-<number>-OUT` and `TRF-<number>-IN`. A test must validate the format and that each number has exactly one leg of each type, with the same `sku` and `quantity`.
- The `timestamp` of `TransferOut` cannot be later than that of `TransferIn`.

**Documented difference from the briefing:** the briefing defines `Transfer` as a single type. This decision replaces it; the briefing is not modified.

**Limitation:** the link depends on a text format. If partial or simultaneous transfers appear, adding a `transferId` field will be reviewed.

## 3. Planned structure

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

`bulkData.test.ts` lives next to `sampleData.ts` in `tests/fixtures/`. `tsconfig.browser.json` includes that fixture to generate the modules for [`../uis/backoffice/test-utils.html`](../uis/backoffice/test-utils.html).

The test location may adapt to the selected runner while remaining separate from production code. Fixtures are test data only, not operational data or persistence.

## 4. Functional requirements

### RF-01 — Models

`src/types/models.ts` exports the interfaces and types `Product`, `Dimensions`, `ProductCategory`, `WarehouseLocation`, `ProductStatus`, `Shipment`, `Destination`, `Country`, `ShipmentPriority`, `ShipmentStatus`, `Carrier`, `InventoryMovement`, and `MovementType`. Implementation status: complete and verified with `npm run typecheck`. The `MovementType` type was updated according to DI-04.

Fields and literal values must match the briefing, except for the agreed replacement of `Shipment.carrier` with `Shipment.carrierId: string | null`.

### RF-02 — Collection operations

Implement and export from `src/utils/collections.ts`:

- `filterProductsByWarehouse(products, warehouse)`.
- `filterProductsByCategory(products, category)`.
- `filterLowStockProducts(products)`, where `stockQuantity <= minStockThreshold`.
- `sortProductsByStock(products, order)`.
- `sortCarriersByReliability(carriers, order)`.

Filters return matching items; sorts accept `"asc" | "desc"`, return new arrays, and do not mutate the input.

**Implementation status:** all five functions are implemented in `src/utils/collections.ts`; `npm run typecheck` and Vitest tests pass.

### RF-03 — Searches

Implement and export from `src/utils/search.ts`:

- `findProductBySKU`: linear, case-insensitive SKU search; returns `Product | null`.
- `findShipmentById`: linear ID search; returns `Shipment | null`.
- `binarySearchProductByWeight`: assumes ascending weights; returns a valid index or `-1`. With duplicate weights it may return any correct match.

**Implementation status:** all three functions are implemented in `src/utils/search.ts`; `npm run typecheck` and Vitest tests pass.

### RF-04 — Costs and carrier selection

Implement and export from `src/utils/transformations.ts`:

- `calculateShippingCost(shipment, product, carrier)`: base rate + unit weight times rate/kg and quantity + distance times rate/km; apply surcharge to the subtotal: Standard 0%, Express 30%, Same-day 60%. Round to two decimal places.
- `scoreCarrierForShipment(carrier, shipment, product)`: destination coverage 20 points; acceptable weight 20; supported priority 15; fragile handling 15 as specified in the briefing; reliability `onTimeRate * 0.3`, up to 30. Round to two decimals.
- `selectBestCarrier(carriers, shipment, product)`: discard scores below 50, select the lowest cost, and return `{ carrier, score, cost }` or `null`. For equal costs, choose the first in the input list.

Selection calculates a recommendation; it does not change the shipment or assign `carrierId`.

### RF-05 — Aggregations and reports

Implement and export from `src/utils/transformations.ts`:

- `countProductsByCategory`: count all categories, including those with zero products.
- `calculateTotalInventoryValue`: sum stock times unit cost and round to two decimals.
- `calculateAverageShipmentDistance`: mean distance rounded to two decimals; an empty array returns `0`.
- `groupShipmentsByStatus`: all statuses as keys and shipment lists, empty where there are no matches.
- `findTopCarriers`: count non-null `carrierId` values, sort by descending count, break ties by first appearance, and limit to `topN`. The output's `carrier` field contains the ID, per DI-01.

**Implementation status:** all eight cost, selection, and aggregation functions are implemented in `src/utils/transformations.ts`; `npm run typecheck` and Vitest tests pass.

### RF-06 — Validation

Implement and export `validateProduct`, `validateShipment`, and `validateCarrier` from `src/utils/validations.ts`. Each returns `{ valid, errors }`, where `valid === true` if and only if `errors` is empty.

`Product` rules:
- `sku` is not empty.
- `weightKg > 0` and `weightKg <= 100`.
- Each dimension is `> 0` and `<= 200`.
- `stockQuantity >= 0`, `minStockThreshold >= 0`.
- `unitCostUSD > 0`.

`Shipment` rules:
- `quantity > 0`.
- `declaredValueUSD > 0`.
- `destination.distanceKm >= 0`.
- `carrierId` may be `null`; existence of the ID is not checked because the briefing does not specify access to a carrier registry.

`Carrier` rules:
- Base, per-kg, and per-km rates are `>= 0`.
- `avgDeliveryDays > 0`.
- `onTimeRate` is between 0 and 100, inclusive.
- `maxWeightKg > 0`.
- `operatesIn` contains at least one country.

Messages must be descriptive and consistent; exact wording is not required because the briefing does not define literal messages. Validation must collect errors instead of stopping at the first one.

**Implementation status:** `validateProduct`, `validateShipment`, and `validateCarrier` are implemented in `src/utils/validations.ts`. They reject non-finite numbers and collect errors; `npm run typecheck` and Vitest tests pass.

### RF-07 — Fixtures and automated tests

Create `src/tests/fixtures/sampleData.ts` with the briefing examples, typed using exported models and adapted to `carrierId`. Create Vitest tests for all functions and rules above. Keep fixtures independent from production and do not mutate them in tests.

Tests must cover, as applicable: empty arrays, found/not-found values, SKU casing differences, inclusive limits, invalid and non-finite values, duplicate weights, surcharges, eligibility filtering, ties, null IDs, non-positive `topN`, and non-mutation.

**Implementation status:** typed fixtures are in `src/tests/fixtures/sampleData.ts`, with 66 tests across seven Vitest files. `npm test` passes (7 files, 66 tests), and `npm run typecheck` passes. The expanded sample data (`bulkProducts`, `bulkCarriers`, `bulkShipments`, `bulkMovements`) is in `sampleData.ts`, and its links are checked in `bulkData.test.ts`.

### RF-08 — Documentation

Create `src/README.es.md` and `src/README.md`, with the English version as a faithful translation. Document structure, imports, actual test and typecheck commands, fixtures, module boundaries, and differences from the briefing. Do not claim commands or tests are available until verified.

**Implementation status:** complete. The module READMEs document scope, commands, tools, utilities, fixtures, and differences from the briefing. Recorded verification: `npm test` (7 files, 66 tests passed) and `npm run typecheck` (passed). The backoffice test page consumes these modules: [`../uis/backoffice/SPEC.md`](../uis/backoffice/SPEC.md).

## 5. Acceptance criteria

### AC-01 — Models

- [x] All interfaces and types in RF-01 are exported and import without errors.
- [x] `Shipment` exposes `carrierId: string | null` and does not also retain `carrier`.
- [x] Other fields and literal types align with the briefing.

### AC-02 — Collections and searches

- [x] Each filter returns only matches and handles empty collections.
- [x] Each sort works ascending and descending and leaves the input unchanged.
- [ ] SKU search ignores case; failed searches return `null` or `-1` according to the signature.
- [ ] Binary search returns a correct match for arrays of one or more items, including duplicates.

### AC-03 — Transformations

- [ ] Cost components and surcharges match RF-04 and monetary output is rounded to two decimals.
- [ ] Each scoring criterion and weight has test coverage; result is rounded to two decimals.
- [ ] Selection excludes scores `< 50`, minimizes cost, breaks ties per DI-03, and returns `null` when no candidate qualifies.
- [ ] Aggregates include empty keys/statuses per RF-05 and apply the specified rounding.
- [ ] `findTopCarriers` ignores null IDs, respects `topN`, breaks ties deterministically, and returns IDs under the `carrier` property.

### AC-04 — Validation

- [ ] Every validation rule has at least one valid and one invalid case.
- [x] Inclusive boundaries and non-finite values are tested.
- [x] Valid input returns `{ valid: true, errors: [] }`; invalid input reports errors and `valid: false`.

### AC-05 — Tests and configuration

- [x] Configuration uses Node.js/npm compatible with the selected Vitest version; versions are documented.
- [x] There is a verifiable command to run Vitest and another to run `tsc --noEmit`.
- [ ] Tests cover every function, RF-07 edge cases, and array immutability.
- [x] Both commands complete successfully in the declared environment.

### AC-06 — Documentation and scope

- [ ] `src/README.es.md` and `src/README.md` exist and are aligned.
- [ ] The `carrier` → `carrierId` difference and the ID returned by `findTopCarriers` are explicit.
- [x] Edge-case decisions are identified as implementation decisions, not original briefing text.
- [ ] Documentation states there is no persistence, backend, or real carrier connection.
- [x] The original briefing is not modified to conceal implementation differences.

## 6. Quality guidance

- Keep modules small, single-purpose, and explicitly exported.
- Use typed parameters and return values; prefer constants or derived types to avoid duplicating status/category lists.
- Keep functions pure, deterministic, and free of side effects.
- Sort copies, not inputs; use fresh fixtures or copies when tests need to mutate data.
- Use Vitest for tests and `tsc --noEmit` for types; these checks complement each other.
- Avoid unapproved extra rules and document any justified deviation from the briefing.
