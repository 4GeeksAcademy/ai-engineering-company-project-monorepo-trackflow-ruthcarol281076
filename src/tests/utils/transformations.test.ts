import { describe, expect, it } from "vitest";
import type { Carrier, Shipment } from "../../types/models.js";
import {
  calculateAverageShipmentDistance,
  calculateShippingCost,
  calculateTotalInventoryValue,
  countProductsByCategory,
  findTopCarriers,
  groupShipmentsByStatus,
  scoreCarrierForShipment,
  selectBestCarrier,
} from "../../utils/transformations.js";
import {
  sampleCarriers,
  sampleProducts,
  sampleShipment,
  sampleShipments,
} from "../fixtures/sampleData.js";

describe("transformation utilities", () => {
  it("calculates shipping subtotal and priority surcharge", () => {
    const product = sampleProducts[1];
    const carrier = sampleCarriers[1];
    const subtotal = 6.5 + 2.3 * 1.5 + 320 * 0.08;
    expect(calculateShippingCost(sampleShipment, product, carrier)).toBe(
      Math.round(subtotal * 1.3 * 100) / 100,
    );
    expect(
      calculateShippingCost({ ...sampleShipment, priority: "Standard" }, product, carrier),
    ).toBe(Math.round(subtotal * 100) / 100);
    expect(
      calculateShippingCost({ ...sampleShipment, priority: "Same-day" }, product, carrier),
    ).toBe(Math.round(subtotal * 1.6 * 100) / 100);
  });

  it("scores carriers against destination, weight, priority, fragility, and reliability", () => {
    expect(scoreCarrierForShipment(sampleCarriers[1], sampleShipment, sampleProducts[1])).toBe(97.6);
    expect(scoreCarrierForShipment(sampleCarriers[0], sampleShipment, sampleProducts[1])).toBe(76.4);
  });

  it("selects the cheapest eligible carrier and returns null when none qualify", () => {
    const result = selectBestCarrier(sampleCarriers, sampleShipment, sampleProducts[1]);
    expect(result?.carrier.id).toBe("CAR-UPS");
    expect(result?.score).toBe(76.4);
    const ineligibleCarrier = {
      ...sampleCarriers[0],
      maxWeightKg: 1,
      acceptsPriority: [],
      handlesFragile: false,
    };
    expect(
      selectBestCarrier([ineligibleCarrier], sampleShipment, sampleProducts[1]),
    ).toBeNull();
  });

  it("counts every product category and totals inventory value", () => {
    expect(countProductsByCategory(sampleProducts)).toEqual({
      Fashion: 1,
      Electronics: 1,
      Cosmetics: 1,
      Home: 0,
      Other: 0,
    });
    expect(countProductsByCategory([]).Home).toBe(0);
    expect(calculateTotalInventoryValue(sampleProducts)).toBe(45 * 35 + 8 * 650 + 120 * 85);
  });

  it("averages shipment distances with rounding and handles empty input", () => {
    expect(calculateAverageShipmentDistance(sampleShipments)).toBe(272.5);
    expect(calculateAverageShipmentDistance([])).toBe(0);
  });

  it("groups shipments under every status", () => {
    const groups = groupShipmentsByStatus(sampleShipments);
    expect(groups.Pending).toHaveLength(2);
    expect(groups.Delivered).toHaveLength(1);
    expect(groups.Assigned).toEqual([]);
  });

  it("counts assigned carrier IDs, keeps first-seen order for ties, and handles topN", () => {
    expect(findTopCarriers(sampleShipments, 2)).toEqual([
      { carrier: "CAR-SEUR", count: 2 },
      { carrier: "CAR-DHL", count: 1 },
    ]);
    expect(findTopCarriers(sampleShipments, 0)).toEqual([]);
    expect(findTopCarriers([], 3)).toEqual([]);
  });

  describe("scoring criteria", () => {
    const laptop = sampleProducts[1];
    const seur = sampleCarriers[1];

    it("awards destination points only when the carrier operates in the destination country", () => {
      expect(scoreCarrierForShipment(seur, sampleShipment, laptop)).toBe(97.6);
      expect(
        scoreCarrierForShipment({ ...seur, operatesIn: ["United States"] }, sampleShipment, laptop),
      ).toBe(77.6);
    });

    it("accepts weight equal to the carrier maximum and rejects heavier totals", () => {
      expect(scoreCarrierForShipment({ ...seur, maxWeightKg: 2.3 }, sampleShipment, laptop)).toBe(97.6);
      expect(scoreCarrierForShipment({ ...seur, maxWeightKg: 2.2 }, sampleShipment, laptop)).toBe(77.6);
    });

    it("multiplies unit weight by quantity before checking the carrier maximum", () => {
      expect(
        scoreCarrierForShipment(
          { ...seur, maxWeightKg: 4 },
          { ...sampleShipment, quantity: 2 },
          laptop,
        ),
      ).toBe(77.6);
    });

    it("awards priority points only when the carrier accepts the shipment priority", () => {
      expect(
        scoreCarrierForShipment({ ...seur, acceptsPriority: ["Standard"] }, sampleShipment, laptop),
      ).toBe(82.6);
    });

    it("awards fragile points for non-fragile products or carriers that handle fragile items", () => {
      expect(
        scoreCarrierForShipment(
          { ...seur, handlesFragile: false },
          sampleShipment,
          { ...laptop, isFragile: false },
        ),
      ).toBe(97.6);
      expect(
        scoreCarrierForShipment({ ...seur, handlesFragile: false }, sampleShipment, laptop),
      ).toBe(82.6);
    });

    it("converts on-time rate to 30 percent weighting with two-decimal rounding", () => {
      expect(scoreCarrierForShipment({ ...seur, onTimeRate: 0 }, sampleShipment, laptop)).toBe(70);
      expect(scoreCarrierForShipment({ ...seur, onTimeRate: 100 }, sampleShipment, laptop)).toBe(100);
      expect(scoreCarrierForShipment({ ...seur, onTimeRate: 33.33 }, sampleShipment, laptop)).toBe(80);
    });

    it("scores zero when no criterion is met", () => {
      const unsuited: Carrier = {
        ...seur,
        operatesIn: ["United States"],
        maxWeightKg: 1,
        acceptsPriority: [],
        handlesFragile: false,
        onTimeRate: 0,
      };
      expect(scoreCarrierForShipment(unsuited, sampleShipment, laptop)).toBe(0);
    });
  });

  describe("carrier selection threshold and ties", () => {
    const laptop = sampleProducts[1];
    const seur = sampleCarriers[1];
    const boundaryCarrier: Carrier = {
      ...seur,
      maxWeightKg: 1,
      onTimeRate: 0,
      acceptsPriority: ["Express"],
    };

    it("includes a carrier whose score is exactly 50", () => {
      const result = selectBestCarrier([boundaryCarrier], sampleShipment, laptop);
      expect(result?.score).toBe(50);
      expect(result?.carrier.id).toBe("CAR-SEUR");
    });

    it("excludes a carrier whose score is below 50 even when it is cheapest", () => {
      const cheapIneligible: Carrier = {
        ...sampleCarriers[0],
        maxWeightKg: 1,
        acceptsPriority: [],
        handlesFragile: false,
        onTimeRate: 10,
      };
      expect(
        scoreCarrierForShipment(cheapIneligible, sampleShipment, laptop),
      ).toBeLessThan(50);
      const result = selectBestCarrier(
        [cheapIneligible, seur, sampleCarriers[2]],
        sampleShipment,
        laptop,
      );
      expect(result?.carrier.id).toBe("CAR-SEUR");
      expect(result?.cost).toBe(calculateShippingCost(sampleShipment, laptop, seur));
    });

    it("keeps the first candidate when costs are equal", () => {
      const twinA: Carrier = { ...seur, id: "CAR-TWIN-A" };
      const twinB: Carrier = { ...seur, id: "CAR-TWIN-B" };
      expect(selectBestCarrier([twinA, twinB], sampleShipment, laptop)?.carrier.id).toBe("CAR-TWIN-A");
      expect(selectBestCarrier([twinB, twinA], sampleShipment, laptop)?.carrier.id).toBe("CAR-TWIN-B");
    });

    it("returns null for an empty carrier list", () => {
      expect(selectBestCarrier([], sampleShipment, laptop)).toBeNull();
    });
  });

  describe("top carrier ties and limits", () => {
    const shipmentFor = (carrierId: string | null): Shipment => ({
      ...sampleShipment,
      carrierId,
    });

    it("orders equal counts by first appearance", () => {
      const shipments = ["CAR-DHL", "CAR-SEUR", "CAR-UPS", "CAR-SEUR", "CAR-UPS", "CAR-DHL", null].map(shipmentFor);
      expect(findTopCarriers(shipments, 3)).toEqual([
        { carrier: "CAR-DHL", count: 2 },
        { carrier: "CAR-SEUR", count: 2 },
        { carrier: "CAR-UPS", count: 2 },
      ]);
    });

    it("reverses tie order when the first appearance changes", () => {
      const shipments = ["CAR-UPS", "CAR-SEUR"].map(shipmentFor);
      expect(findTopCarriers(shipments, 2)).toEqual([
        { carrier: "CAR-UPS", count: 1 },
        { carrier: "CAR-SEUR", count: 1 },
      ]);
    });

    it("ranks higher counts before first appearance", () => {
      const shipments = ["CAR-UPS", "CAR-SEUR", "CAR-SEUR"].map(shipmentFor);
      expect(findTopCarriers(shipments, 2)[0]).toEqual({ carrier: "CAR-SEUR", count: 2 });
    });

    it("ignores null carrier IDs", () => {
      expect(findTopCarriers([null, null].map(shipmentFor), 5)).toEqual([]);
      expect(findTopCarriers([null, "CAR-UPS"].map(shipmentFor), 5)).toEqual([
        { carrier: "CAR-UPS", count: 1 },
      ]);
    });

    it("truncates to topN and returns all entries when topN exceeds the unique count", () => {
      const shipments = ["CAR-DHL", "CAR-SEUR"].map(shipmentFor);
      expect(findTopCarriers(shipments, 1)).toEqual([{ carrier: "CAR-DHL", count: 1 }]);
      expect(findTopCarriers(shipments, 10)).toHaveLength(2);
      expect(findTopCarriers(shipments, -2)).toEqual([]);
    });

    it("does not mutate the input shipments", () => {
      const input = [...sampleShipments];
      const copy = [...input];
      findTopCarriers(input, 2);
      expect(input).toEqual(copy);
    });
  });
});
