import { describe, expect, it } from "vitest";
import {
  filterLowStockProducts,
  filterProductsByCategory,
  filterProductsByWarehouse,
  sortCarriersByReliability,
  sortProductsByStock,
} from "../../utils/collections.js";
import { sampleCarriers, sampleProducts } from "../fixtures/sampleData.js";

describe("collection utilities", () => {
  it("filters products by warehouse and category", () => {
    expect(filterProductsByWarehouse(sampleProducts, "Los Angeles")).toHaveLength(2);
    expect(filterProductsByCategory(sampleProducts, "Electronics").map((p) => p.sku)).toEqual([
      "LAPTOP-DELL-15",
    ]);
    expect(filterProductsByWarehouse([], "Zaragoza")).toEqual([]);
  });

  it("returns products at or below their stock threshold", () => {
    expect(filterLowStockProducts(sampleProducts).map((p) => p.sku)).toEqual([
      "LAPTOP-DELL-15",
    ]);
    expect(filterLowStockProducts([])).toEqual([]);
  });

  it("sorts product stock ascending/descending without mutating input", () => {
    const input = [...sampleProducts];
    const original = [...input];
    expect(sortProductsByStock(input, "asc").map((p) => p.stockQuantity)).toEqual([8, 45, 120]);
    expect(sortProductsByStock(input, "desc").map((p) => p.stockQuantity)).toEqual([120, 45, 8]);
    expect(input).toEqual(original);
  });

  it("sorts carrier reliability without mutating input", () => {
    const input = [...sampleCarriers];
    const original = [...input];
    expect(sortCarriersByReliability(input, "asc").map((c) => c.onTimeRate)).toEqual([88, 92, 95]);
    expect(sortCarriersByReliability(input, "desc").map((c) => c.onTimeRate)).toEqual([95, 92, 88]);
    expect(input).toEqual(original);
  });
});
