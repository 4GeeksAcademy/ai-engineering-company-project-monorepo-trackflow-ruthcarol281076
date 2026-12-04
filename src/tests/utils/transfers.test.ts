import { describe, expect, it } from "vitest";
import type { InventoryMovement } from "../../types/models.js";
import {
  calculateWarehouseStock,
  createTransferMovements,
} from "../../utils/transformations.js";
import {
  parseTransferLegId,
  validateTransferLegs,
} from "../../utils/validations.js";
import { sampleMovements } from "../fixtures/sampleData.js";

const timestamp = new Date("2024-03-05");

function leg(
  id: string,
  type: InventoryMovement["type"],
  overrides: Partial<InventoryMovement> = {},
): InventoryMovement {
  return {
    id,
    sku: "LAPTOP-DELL-15",
    warehouse: "Zaragoza",
    type,
    quantity: 2,
    reason: "Rebalance",
    timestamp,
    ...overrides,
  };
}

describe("transfer leg id format", () => {
  it("accepts TRF-<number>-OUT and TRF-<number>-IN", () => {
    expect(parseTransferLegId("TRF-1-OUT")).toEqual({ transferNumber: 1, side: "OUT" });
    expect(parseTransferLegId("TRF-42-IN")).toEqual({ transferNumber: 42, side: "IN" });
  });

  it("rejects ids that do not follow the convention", () => {
    for (const id of ["TRF-1", "TRF-OUT", "TRF-1-out", "MV-0001", "TRF-1.5-OUT", "TRF-1-OUT "]) {
      expect(parseTransferLegId(id)).toBeNull();
    }
  });

  it("reports malformed ids in validation", () => {
    const result = validateTransferLegs([leg("TRF-1", "TransferOut")]);
    expect(result.valid).toBe(false);
    expect(result.errors[0]).toContain("TRF-<number>-OUT or TRF-<number>-IN");
  });
});

describe("transfer leg pairing", () => {
  it("accepts the sample pair", () => {
    expect(validateTransferLegs(sampleMovements.filter((m) => m.id.startsWith("TRF-")))).toEqual({
      valid: true,
      errors: [],
    });
  });

  it("rejects a transfer without its IN leg", () => {
    const result = validateTransferLegs([leg("TRF-1-OUT", "TransferOut")]);
    expect(result.errors).toContain("TRF-1: must have exactly one OUT and one IN leg.");
  });

  it("rejects a transfer with two legs of the same side", () => {
    const result = validateTransferLegs([
      leg("TRF-1-OUT", "TransferOut"),
      leg("TRF-1-OUT", "TransferOut"),
      leg("TRF-1-IN", "TransferIn"),
    ]);
    expect(result.errors).toContain("TRF-1: must have exactly one OUT and one IN leg.");
  });

  it("rejects a leg whose type does not match its id", () => {
    const result = validateTransferLegs([
      leg("TRF-1-OUT", "TransferIn"),
      leg("TRF-1-IN", "TransferIn"),
    ]);
    expect(result.errors).toContain("TRF-1-OUT: type must be TransferOut.");
  });

  it("rejects legs with different sku or quantity", () => {
    const result = validateTransferLegs([
      leg("TRF-1-OUT", "TransferOut"),
      leg("TRF-1-IN", "TransferIn", { sku: "SHOE-BLK-42", quantity: 3 }),
    ]);
    expect(result.errors).toContain("TRF-1: both legs must have the same sku.");
    expect(result.errors).toContain("TRF-1: both legs must have the same quantity.");
  });

  it("rejects a TransferOut timestamped after its TransferIn", () => {
    const result = validateTransferLegs([
      leg("TRF-1-OUT", "TransferOut", { timestamp: new Date("2024-03-06") }),
      leg("TRF-1-IN", "TransferIn", { timestamp: new Date("2024-03-05") }),
    ]);
    expect(result.errors).toContain("TRF-1: TransferOut cannot be later than TransferIn.");
  });
});

describe("transfer creation and stock", () => {
  it("creates an OUT and IN pair from the origin to the destination", () => {
    const [out, inLeg] = createTransferMovements(
      {
        transferNumber: 2,
        sku: "LAPTOP-DELL-15",
        quantity: 1,
        origin: "Zaragoza",
        destination: "Los Angeles",
        timestamp,
        reason: "Rebalance",
      },
      sampleMovements,
    );
    expect(out).toMatchObject({ id: "TRF-2-OUT", type: "TransferOut", warehouse: "Zaragoza" });
    expect(inLeg).toMatchObject({ id: "TRF-2-IN", type: "TransferIn", warehouse: "Los Angeles" });
  });

  it("refuses a transfer when the origin lacks stock", () => {
    expect(() =>
      createTransferMovements(
        {
          transferNumber: 3,
          sku: "LAPTOP-DELL-15",
          quantity: 10,
          origin: "Zaragoza",
          destination: "Los Angeles",
          timestamp,
          reason: "Rebalance",
        },
        sampleMovements,
      ),
    ).toThrow("Insufficient stock at Zaragoza");
  });

  it("refuses a transfer to the same warehouse", () => {
    expect(() =>
      createTransferMovements(
        {
          transferNumber: 4,
          sku: "LAPTOP-DELL-15",
          quantity: 1,
          origin: "Zaragoza",
          destination: "Zaragoza",
          timestamp,
          reason: "Rebalance",
        },
        sampleMovements,
      ),
    ).toThrow("origin and destination must differ.");
  });

  it("records a chained transfer A -> B -> C as two pairs", () => {
    const ledger: InventoryMovement[] = [
      leg("MV-0001", "Inbound", { warehouse: "Zaragoza", quantity: 5 }),
    ];
    const first = createTransferMovements(
      {
        transferNumber: 1,
        sku: "LAPTOP-DELL-15",
        quantity: 5,
        origin: "Zaragoza",
        destination: "Los Angeles",
        timestamp,
        reason: "Rebalance",
      },
      ledger,
    );
    const second = createTransferMovements(
      {
        transferNumber: 2,
        sku: "LAPTOP-DELL-15",
        quantity: 5,
        origin: "Los Angeles",
        destination: "Zaragoza",
        timestamp,
        reason: "Return",
      },
      [...ledger, ...first],
    );
    const all = [...first, ...second];

    expect(validateTransferLegs(all).valid).toBe(true);
    expect(calculateWarehouseStock(all, "LAPTOP-DELL-15")).toEqual({
      "Los Angeles": 0,
      Zaragoza: 0,
    });
  });

  it("sums stock per warehouse for one SKU only", () => {
    expect(calculateWarehouseStock(sampleMovements, "LAPTOP-DELL-15")).toEqual({
      "Los Angeles": 2,
      Zaragoza: 3,
    });
    expect(calculateWarehouseStock(sampleMovements, "SHOE-BLK-42")).toEqual({
      "Los Angeles": 0,
      Zaragoza: 0,
    });
  });
});
