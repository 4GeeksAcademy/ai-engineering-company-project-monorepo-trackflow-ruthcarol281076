import type { Carrier, InventoryMovement, Product, Shipment } from "../types/models.js";

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

function isFiniteNumber(value: number): boolean {
  return Number.isFinite(value);
}

function isFiniteWithinRange(
  value: number,
  minimum: number,
  maximum: number,
): boolean {
  return isFiniteNumber(value) && value >= minimum && value <= maximum;
}

/** Validate product fields and collect every rule violation. */
export function validateProduct(product: Product): ValidationResult {
  const errors: string[] = [];

  if (product.sku.trim().length === 0) {
    errors.push("sku must not be empty.");
  }
  if (!isFiniteWithinRange(product.weightKg, Number.MIN_VALUE, 100)) {
    errors.push("weightKg must be greater than 0 and at most 100.");
  }

  for (const [dimension, value] of Object.entries(product.dimensions)) {
    if (!isFiniteWithinRange(value, Number.MIN_VALUE, 200)) {
      errors.push(`${dimension} must be greater than 0 and at most 200.`);
    }
  }

  if (!isFiniteNumber(product.stockQuantity) || product.stockQuantity < 0) {
    errors.push("stockQuantity must be a finite number greater than or equal to 0.");
  }
  if (
    !isFiniteNumber(product.minStockThreshold) ||
    product.minStockThreshold < 0
  ) {
    errors.push(
      "minStockThreshold must be a finite number greater than or equal to 0.",
    );
  }
  if (!isFiniteNumber(product.unitCostUSD) || product.unitCostUSD <= 0) {
    errors.push("unitCostUSD must be a finite number greater than 0.");
  }

  return { valid: errors.length === 0, errors };
}

/** Validate shipment fields and collect every rule violation. */
export function validateShipment(shipment: Shipment): ValidationResult {
  const errors: string[] = [];

  if (!isFiniteNumber(shipment.quantity) || shipment.quantity <= 0) {
    errors.push("quantity must be a finite number greater than 0.");
  }
  if (
    !isFiniteNumber(shipment.declaredValueUSD) ||
    shipment.declaredValueUSD <= 0
  ) {
    errors.push("declaredValueUSD must be a finite number greater than 0.");
  }
  if (
    !isFiniteNumber(shipment.destination.distanceKm) ||
    shipment.destination.distanceKm < 0
  ) {
    errors.push(
      "destination.distanceKm must be a finite number greater than or equal to 0.",
    );
  }

  return { valid: errors.length === 0, errors };
}

/** Validate carrier fields and collect every rule violation. */
export function validateCarrier(carrier: Carrier): ValidationResult {
  const errors: string[] = [];

  for (const [field, value] of [
    ["baseRateUSD", carrier.baseRateUSD],
    ["ratePerKgUSD", carrier.ratePerKgUSD],
    ["ratePerKmUSD", carrier.ratePerKmUSD],
  ] as const) {
    if (!isFiniteNumber(value) || value < 0) {
      errors.push(`${field} must be a finite number greater than or equal to 0.`);
    }
  }

  if (!isFiniteNumber(carrier.avgDeliveryDays) || carrier.avgDeliveryDays <= 0) {
    errors.push("avgDeliveryDays must be a finite number greater than 0.");
  }
  if (!isFiniteWithinRange(carrier.onTimeRate, 0, 100)) {
    errors.push("onTimeRate must be a finite number between 0 and 100.");
  }
  if (!isFiniteNumber(carrier.maxWeightKg) || carrier.maxWeightKg <= 0) {
    errors.push("maxWeightKg must be a finite number greater than 0.");
  }
  if (carrier.operatesIn.length === 0) {
    errors.push("operatesIn must contain at least one country.");
  }

  return { valid: errors.length === 0, errors };
}

const TRANSFER_LEG_ID_PATTERN = /^TRF-(\d+)-(OUT|IN)$/;

/** Parse a transfer leg id; returns null when it does not match TRF-<number>-OUT or TRF-<number>-IN. */
export function parseTransferLegId(
  id: string,
): { transferNumber: number; side: "OUT" | "IN" } | null {
  const match = TRANSFER_LEG_ID_PATTERN.exec(id);
  if (match === null) {
    return null;
  }
  return { transferNumber: Number(match[1]), side: match[2] as "OUT" | "IN" };
}

/** Validate transfer legs: id format, leg type, and one OUT and one IN per transfer with matching sku and quantity. */
export function validateTransferLegs(legs: InventoryMovement[]): ValidationResult {
  const errors: string[] = [];
  const transfers = new Map<
    number,
    { outLegs: InventoryMovement[]; inLegs: InventoryMovement[] }
  >();

  for (const leg of legs) {
    const parsed = parseTransferLegId(leg.id);
    if (parsed === null) {
      errors.push(`${leg.id}: id must match TRF-<number>-OUT or TRF-<number>-IN.`);
      continue;
    }

    const expectedType = parsed.side === "OUT" ? "TransferOut" : "TransferIn";
    if (leg.type !== expectedType) {
      errors.push(`${leg.id}: type must be ${expectedType}.`);
    }

    const entry = transfers.get(parsed.transferNumber) ?? { outLegs: [], inLegs: [] };
    if (parsed.side === "OUT") {
      entry.outLegs.push(leg);
    } else {
      entry.inLegs.push(leg);
    }
    transfers.set(parsed.transferNumber, entry);
  }

  for (const [transferNumber, { outLegs, inLegs }] of transfers) {
    const label = `TRF-${transferNumber}`;
    if (outLegs.length !== 1 || inLegs.length !== 1) {
      errors.push(`${label}: must have exactly one OUT and one IN leg.`);
      continue;
    }

    const [outLeg] = outLegs;
    const [inLeg] = inLegs;
    if (outLeg.sku !== inLeg.sku) {
      errors.push(`${label}: both legs must have the same sku.`);
    }
    if (outLeg.quantity !== inLeg.quantity) {
      errors.push(`${label}: both legs must have the same quantity.`);
    }
    if (outLeg.timestamp.getTime() > inLeg.timestamp.getTime()) {
      errors.push(`${label}: TransferOut cannot be later than TransferIn.`);
    }
  }

  return { valid: errors.length === 0, errors };
}
