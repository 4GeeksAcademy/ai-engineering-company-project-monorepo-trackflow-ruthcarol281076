import { describe, expect, it } from "vitest";
import {
  bulkCarriers,
  bulkMovements,
  bulkProducts,
  bulkShipments,
} from "./sampleData.js";

const productBySku = new Map(bulkProducts.map((p) => [p.sku, p]));
const carrierById = new Map(bulkCarriers.map((c) => [c.id, c]));
const shipmentById = new Map(bulkShipments.map((s) => [s.id, s]));
const countryOf = { "Los Angeles": "United States", Zaragoza: "Spain" } as const;

describe("bulk sample data", () => {
  it("has 30 products, 4 carriers and 50 shipments with unique ids", () => {
    expect(bulkProducts).toHaveLength(30);
    expect(bulkCarriers).toHaveLength(4);
    expect(bulkShipments).toHaveLength(50);
    expect(new Set(bulkProducts.map((p) => p.sku)).size).toBe(30);
    expect(shipmentById.size).toBe(50);
  });

  it("links every shipment to an existing product and warehouse", () => {
    for (const shipment of bulkShipments) {
      const product = productBySku.get(shipment.sku);
      expect(product, shipment.id).toBeDefined();
      expect(shipment.origin, shipment.id).toBe(product?.warehouse);
    }
  });

  it("links assigned shipments to a carrier that operates in the destination country", () => {
    for (const shipment of bulkShipments) {
      const country = countryOf[shipment.origin];
      expect(shipment.destination.country, shipment.id).toBe(country);
      if (shipment.status === "Pending") {
        expect(shipment.carrierId, shipment.id).toBeNull();
        continue;
      }
      const carrier = carrierById.get(shipment.carrierId ?? "");
      expect(carrier, shipment.id).toBeDefined();
      expect(carrier?.operatesIn, shipment.id).toContain(country);
      expect(carrier?.acceptsPriority, shipment.id).toContain(shipment.priority);
    }
  });

  it("links one outbound movement per dispatched shipment, with matching data", () => {
    const outbound = bulkMovements.filter((m) => m.type === "Outbound");
    const dispatched = bulkShipments.filter((s) => s.carrierId !== null);
    expect(outbound).toHaveLength(dispatched.length);

    for (const movement of outbound) {
      const shipmentId = movement.id.replace(/^MV-/, "").replace(/-OUT$/, "");
      const shipment = shipmentById.get(shipmentId);
      expect(shipment, movement.id).toBeDefined();
      expect(movement.sku).toBe(shipment?.sku);
      expect(movement.warehouse).toBe(shipment?.origin);
      expect(movement.quantity).toBe(shipment?.quantity);
      expect(movement.reason).toContain(shipmentId);
      expect(movement.reason).toContain(shipment?.carrierId ?? "");
    }
  });

  it("links one inbound movement per product", () => {
    const inbound = bulkMovements.filter((m) => m.type === "Inbound");
    expect(inbound.map((m) => m.sku).sort()).toEqual(bulkProducts.map((p) => p.sku).sort());
    for (const movement of inbound) {
      expect(movement.id).toBe(`MV-IN-${movement.sku}`);
      expect(movement.warehouse).toBe(productBySku.get(movement.sku)?.warehouse);
    }
  });

  it("keeps movement ids unique", () => {
    expect(new Set(bulkMovements.map((m) => m.id)).size).toBe(bulkMovements.length);
  });
});
