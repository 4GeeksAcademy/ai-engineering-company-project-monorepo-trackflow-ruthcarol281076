import { describe, expect, it } from "vitest";
import {
  validateCarrier,
  validateProduct,
  validateShipment,
} from "../../utils/validations.js";
import {
  sampleCarriers,
  sampleProducts,
  sampleShipment,
} from "../fixtures/sampleData.js";

describe("validation utilities", () => {
  it("accepts valid products and enforces inclusive maximums", () => {
    expect(validateProduct(sampleProducts[0])).toEqual({ valid: true, errors: [] });
    expect(
      validateProduct({
        ...sampleProducts[0],
        weightKg: 100,
        dimensions: { lengthCm: 200, widthCm: 200, heightCm: 200 },
      }).valid,
    ).toBe(true);
  });

  it("collects product errors and rejects non-finite numeric values", () => {
    const result = validateProduct({
      ...sampleProducts[0],
      sku: " ",
      weightKg: Number.NaN,
      stockQuantity: Number.POSITIVE_INFINITY,
      dimensions: { lengthCm: 0, widthCm: 201, heightCm: Number.NaN },
    });
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(5);
  });

  it("accepts valid shipment with null carrier and validates numeric fields", () => {
    expect(validateShipment(sampleShipment)).toEqual({ valid: true, errors: [] });
    expect(
      validateShipment({
        ...sampleShipment,
        quantity: 0,
        declaredValueUSD: Number.POSITIVE_INFINITY,
        destination: { ...sampleShipment.destination, distanceKm: -1 },
      }).errors,
    ).toHaveLength(3);
  });

  it("accepts valid carriers and rejects invalid ranges or empty operation regions", () => {
    expect(validateCarrier(sampleCarriers[0])).toEqual({ valid: true, errors: [] });
    expect(
      validateCarrier({
        ...sampleCarriers[0],
        baseRateUSD: -1,
        avgDeliveryDays: 0,
        onTimeRate: 101,
        maxWeightKg: Number.NaN,
        operatesIn: [],
      }).errors,
    ).toHaveLength(5);
  });
});
