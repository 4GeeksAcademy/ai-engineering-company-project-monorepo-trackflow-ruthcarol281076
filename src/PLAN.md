# PLAN — TrackFlow Models and Utilities Implementation

## 1. Purpose and status

This plan organizes the work described in [`BRIEFING.es.md`](./BRIEFING.es.md) and specified in [`SPEC.es.md`](./SPEC.es.md). It is an execution plan, not evidence that code, tests, or tools have already been implemented.

**Verified starting point before phase 1:** `src/types/models.ts` contained models without explicit exports, and `src/utils/` did not contain the required utilities. There was no TypeScript or test configuration for `src/`, and Node.js/npm were unavailable in the terminal.

**Current progress:** phases 1 through 6 are complete, including the transfer change (DI-04). Models, utilities, fixtures, and bilingual module documentation are implemented. Final validation: `npm test` (7 files, 66 tests passed) and `npm run typecheck` (passed).

## 2. Agreed decisions and coding best practices

- `Shipment` will use `carrierId: string | null`, not a nested `Carrier` object or the briefing's `carrier` field. The ID references `Carrier.id` and avoids duplicating information that may change.
- **Vitest** is recommended for tests, and **TypeScript with `tsc --noEmit`** for static checking. A separate TypeScript runtime will not be added: Vitest can execute `.ts` test files.
- Tests and fixtures will be kept separate from production utilities.
- Functions will be deterministic and will not mutate input arrays; sorting will operate on copies.
- Differences and decisions not defined by the briefing will be documented in the SPEC and module README. They will not be presented as original requirements.

## 3. Work phases

### Phase 1 — Prepare tools and configuration

1. Use an environment with a Node.js version compatible with the selected Vitest version and npm.
2. Define the scope of the tooling package (preferably limited to `src/`, without changing the static frontends' configuration).
3. Add TypeScript and Vitest as development dependencies, a TypeScript configuration for source and tests, and clear test and typecheck scripts.
4. Confirm the commands work in a clean environment and document the versions used.

**Best practices:** keep installation scoped to this educational module where possible, pin dependencies with a lockfile, and avoid adding redundant test runners.

### Phase 2 — Complete the models (completed)

1. Export the interfaces and types in `src/types/models.ts`.
2. Change the shipment field to `carrierId: string | null`.
3. Keep all other fields, categories, statuses, and literal values aligned with the briefing.
4. Verify the types can be imported by all modules without circular dependencies.

**Exit criterion:** models represent the approved decisions and pass type checking.

### Phase 3 — Implement utilities (completed)

Implement and export public functions in files separated by responsibility:

1. `src/utils/collections.ts`: product and carrier filters and sort operations.
2. `src/utils/search.ts`: linear and binary searches.
3. `src/utils/transformations.ts`: costs, scoring, selection, aggregations, and grouping.
4. `src/utils/validations.ts`: product, shipment, and carrier validators.

**Best practices:** use explicit types, avoid global state, handle empty arrays, copy before sorting, do not hide invalid data with coercions, and follow the required rounding. Do not add business rules beyond the SPEC without explicit agreement.

### Phase 4 — Prepare fixtures and tests (completed)

1. Create reusable typed fixtures in `src/tests/fixtures/sampleData.ts`, based on the briefing examples and adapted to `carrierId`.
2. Create Vitest tests for every required function.
3. Include normal cases, empty collections, missing results, inclusive limits, non-finite values, surcharges, unsuitable carriers, ties, and unassigned shipments.
4. Explicitly verify sorting functions do not change the original arrays.

**Best practices:** make each test describe observable behavior; avoid tests that depend on execution order or mutate shared fixtures.

### Phase 5 — Document and validate (completed)

1. Create `src/README.es.md` and `src/README.md` as a faithful translation.
2. Document structure, test/typecheck commands, fixture location, module boundaries, and differences from the briefing; especially `carrier` → `carrierId` and the meaning of the `carrier` field returned by `findTopCarriers`.
3. Run the focused tests and `tsc --noEmit`.
4. Review consistency among the SPEC, README, types, and actual test results.

**Exit criterion:** do not document a validation as passed unless it was run; report the actual tools, commands, and results.

**Result of that phase:** `src/README.es.md` and `src/README.md` were created; at that point `npm test` passed 46 tests across 5 files. The current count (7 files, 66 tests) is in the progress summary above.

### Phase 6 — Inventory transfers (completed, DI-04)

1. Replace `Transfer` with `TransferOut` and `TransferIn` in `MovementType` in `src/types/models.ts`, without changing the structure of `InventoryMovement`.
2. Add to `validations.ts` the check of the `TRF-<number>-OUT`/`-IN` format and of leg pairing.
3. Add to `transformations.ts` the function that generates the movement pair and the per-warehouse stock calculation.
4. Update `src/tests/fixtures/sampleData.ts` and add tests for the format, pairing, and per-warehouse stock.
5. Update the READMEs (es/en), `src/SPEC`, and `CONTEXT`, and record the difference from the briefing.
6. Verify with `npm test` and `npm run typecheck`, and regenerate `uis/backoffice/js/` with `npm run build:browser`.

**Exit criterion:** the example movements meet the DI-04 rules and tests cover them. The briefing still uses `Transfer`; the difference is documented in DI-04.

## 4. Dependencies and blockers

- **Environment blocker resolved:** Node.js and npm are available, local dependencies are installed, and Vitest now runs all 66 tests successfully.
- Model changes precede utilities and fixtures because those depend on exported interfaces.
- Tests depend on selecting and configuring the runner.
- Final documentation must reflect implemented behavior and tests actually executed.

## 5. Deliverables

- `src/types/models.ts` with exported types and `Shipment.carrierId`.
- Utilities in `src/utils/collections.ts`, `search.ts`, `transformations.ts`, and `validations.ts`.
- Agreed TypeScript/Vitest configuration and development commands.
- Fixtures and automated tests under `src/tests/`.
- `src/README.es.md` and `src/README.md`.
- Reported test and typecheck results.
