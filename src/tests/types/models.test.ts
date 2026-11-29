import { describe, expect, expectTypeOf, it } from "vitest";
import type {
  Carrier,
  Country,
  InventoryMovement,
  MovementType,
  Product,
  ProductCategory,
  ProductStatus,
  Shipment,
  ShipmentPriority,
  ShipmentStatus,
  WarehouseLocation,
} from "../../types/models.js";
import {
  sampleCarriers,
  sampleProducts,
  sampleShipment,
  sampleShipments,
} from "../fixtures/sampleData.js";

describe("model types", () => {
  it("exposes carrierId as string or null and never carrier on shipments", () => {
    expectTypeOf(sampleShipment.carrierId).toEqualTypeOf<string | null>();
    expect(sampleShipment).not.toHaveProperty("carrier");
    expect(sampleShipments.every((shipment) => !("carrier" in shipment))).toBe(true);
  });

  it("types enumerated fields with their declared literal unions", () => {
    expectTypeOf<Shipment["status"]>().toEqualTypeOf<ShipmentStatus>();
    expectTypeOf<Shipment["priority"]>().toEqualTypeOf<ShipmentPriority>();
    expectTypeOf<Shipment["origin"]>().toEqualTypeOf<WarehouseLocation>();
    expectTypeOf<Shipment["destination"]["country"]>().toEqualTypeOf<Country>();
    expectTypeOf<Product["category"]>().toEqualTypeOf<ProductCategory>();
    expectTypeOf<Product["status"]>().toEqualTypeOf<ProductStatus>();
    expectTypeOf<Carrier["operatesIn"]>().toEqualTypeOf<Country[]>();
    expectTypeOf<Carrier["acceptsPriority"]>().toEqualTypeOf<ShipmentPriority[]>();
    expectTypeOf<InventoryMovement["type"]>().toEqualTypeOf<MovementType>();
  });

  it("accepts every declared literal value", () => {
    const statuses: ShipmentStatus[] = ["Pending", "Assigned", "In transit", "Delivered", "Failed"];
    const priorities: ShipmentPriority[] = ["Standard", "Express", "Same-day"];
    const categories: ProductCategory[] = ["Fashion", "Electronics", "Cosmetics", "Home", "Other"];
    const productStatuses: ProductStatus[] = ["Active", "Low stock", "Out of stock", "Discontinued"];
    const countries: Country[] = ["United States", "Spain"];
    const warehouses: WarehouseLocation[] = ["Los Angeles", "Zaragoza"];
    const movementTypes: MovementType[] = ["Inbound", "Outbound", "TransferOut", "TransferIn", "Adjustment"];

    expect(statuses).toHaveLength(5);
    expect(priorities).toHaveLength(3);
    expect(categories).toHaveLength(5);
    expect(productStatuses).toHaveLength(4);
    expect(countries).toHaveLength(2);
    expect(warehouses).toHaveLength(2);
    expect(movementTypes).toHaveLength(5);
  });

  it("builds an inventory movement that satisfies its interface", () => {
    const movement: InventoryMovement = {
      id: "MV-0001",
      sku: "SHOE-BLK-42",
      warehouse: "Los Angeles",
      type: "Inbound",
      quantity: 10,
      reason: "Restock",
      timestamp: new Date("2024-03-01"),
    };
    expect(movement.type).toBe("Inbound");
  });

  it("keeps carrier and product fixtures aligned with their interfaces", () => {
    expectTypeOf(sampleCarriers[0]).toEqualTypeOf<Carrier>();
    expectTypeOf(sampleProducts[0].dimensions.lengthCm).toEqualTypeOf<number>();
    expect(sampleCarriers.every((carrier) => carrier.id.startsWith("CAR-"))).toBe(true);
  });
});
