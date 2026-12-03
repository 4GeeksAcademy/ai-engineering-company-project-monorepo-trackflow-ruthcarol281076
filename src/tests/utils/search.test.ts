import { describe, expect, it } from "vitest";
import type { Product } from "../../types/models.js";
import {
  binarySearchProductByWeight,
  findProductBySKU,
  findShipmentById,
} from "../../utils/search.js";
import { sampleProducts, sampleShipment, sampleShipments } from "../fixtures/sampleData.js";

describe("search utilities", () => {
  it("finds product SKU without case sensitivity and returns null when absent", () => {
    expect(findProductBySKU(sampleProducts, "shoe-blk-42")?.sku).toBe("SHOE-BLK-42");
    expect(findProductBySKU(sampleProducts, "missing")).toBeNull();
  });

  it("finds shipment by exact ID and returns null when absent", () => {
    const expectedShipment = sampleShipments.find(
      ({ id }) => id === sampleShipment.id,
    );
    expect(findShipmentById(sampleShipments, sampleShipment.id)).toEqual(
      expectedShipment,
    );
    expect(findShipmentById(sampleShipments, "missing")).toBeNull();
  });

  it("binary searches ascending product weights", () => {
    const sorted = [...sampleProducts].sort((a, b) => a.weightKg - b.weightKg);
    expect(sorted[binarySearchProductByWeight(sorted, 0.8)].weightKg).toBe(0.8);
    expect(binarySearchProductByWeight(sorted, 99)).toBe(-1);
    expect(binarySearchProductByWeight([], 0.8)).toBe(-1);
  });

  it("returns a valid matching index when weights are duplicated", () => {
    const duplicateWeightProducts = [sampleProducts[0], { ...sampleProducts[1], weightKg: 0.8 }];
    const index = binarySearchProductByWeight(duplicateWeightProducts, 0.8);
    expect(index).toBeGreaterThanOrEqual(0);
    expect(duplicateWeightProducts[index].weightKg).toBe(0.8);
  });

  describe("binary search with duplicate and boundary weights", () => {
    const withWeight = (weightKg: number): Product => ({ ...sampleProducts[0], weightKg });
    const isValidMatch = (products: Product[], index: number, weight: number): boolean =>
      index >= 0 && products[index].weightKg === weight;

    it("returns a valid index when every weight is duplicated", () => {
      const products = [1, 1, 1].map(withWeight);
      expect(isValidMatch(products, binarySearchProductByWeight(products, 1), 1)).toBe(true);
    });

    it("returns a valid index within a run of duplicates in the middle", () => {
      const products = [0.3, 0.8, 0.8, 0.8, 2.3].map(withWeight);
      const index = binarySearchProductByWeight(products, 0.8);
      expect([1, 2, 3]).toContain(index);
    });

    it("finds the first and last of two distinct weights", () => {
      const products = [0.3, 2.3].map(withWeight);
      expect(binarySearchProductByWeight(products, 0.3)).toBe(0);
      expect(binarySearchProductByWeight(products, 2.3)).toBe(1);
    });

    it("handles single-element arrays for hits and misses", () => {
      const products = [withWeight(0.8)];
      expect(binarySearchProductByWeight(products, 0.8)).toBe(0);
      expect(binarySearchProductByWeight(products, 0.9)).toBe(-1);
    });

    it("returns -1 for targets between or outside the existing weights", () => {
      const products = [0.3, 0.8, 0.8, 2.3].map(withWeight);
      expect(binarySearchProductByWeight(products, 1)).toBe(-1);
      expect(binarySearchProductByWeight(products, 0.1)).toBe(-1);
      expect(binarySearchProductByWeight(products, 5)).toBe(-1);
    });
  });
});
