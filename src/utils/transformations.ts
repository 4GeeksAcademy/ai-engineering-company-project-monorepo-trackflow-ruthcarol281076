import type {
  Carrier,
  InventoryMovement,
  Product,
  ProductCategory,
  Shipment,
  ShipmentStatus,
  WarehouseLocation,
} from "../types/models.js";
import { validateTransferLegs } from "./validations.js";

const PRODUCT_CATEGORIES: ProductCategory[] = [
  "Fashion",
  "Electronics",
  "Cosmetics",
  "Home",
  "Other",
];

const WAREHOUSES: WarehouseLocation[] = ["Los Angeles", "Zaragoza"];

export interface TransferRequest {
  transferNumber: number;
  sku: string;
  quantity: number;
  origin: WarehouseLocation;
  destination: WarehouseLocation;
  timestamp: Date;
  reason: string;
}

function roundToTwoDecimals(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/** Calculate a shipment's total cost, including its priority surcharge. */
export function calculateShippingCost(
  shipment: Shipment,
  product: Product,
  carrier: Carrier,
): number {
  const subtotal =
    carrier.baseRateUSD +
    product.weightKg * carrier.ratePerKgUSD * shipment.quantity +
    shipment.destination.distanceKm * carrier.ratePerKmUSD;
  const surchargeRate = {
    Standard: 0,
    Express: 0.3,
    "Same-day": 0.6,
  }[shipment.priority];

  return roundToTwoDecimals(subtotal * (1 + surchargeRate));
}

/** Score a carrier's suitability for a shipment on a 0–100 scale. */
export function scoreCarrierForShipment(
  carrier: Carrier,
  shipment: Shipment,
  product: Product,
): number {
  const destinationScore = carrier.operatesIn.includes(shipment.destination.country)
    ? 20
    : 0;
  const weightScore =
    product.weightKg * shipment.quantity <= carrier.maxWeightKg ? 20 : 0;
  const priorityScore = carrier.acceptsPriority.includes(shipment.priority)
    ? 15
    : 0;
  const fragileScore =
    !product.isFragile || carrier.handlesFragile ? 15 : 0;
  const reliabilityScore = carrier.onTimeRate * 0.3;

  return roundToTwoDecimals(
    destinationScore +
      weightScore +
      priorityScore +
      fragileScore +
      reliabilityScore,
  );
}

/** Select the eligible carrier with the lowest shipping cost. */
export function selectBestCarrier(
  carriers: Carrier[],
  shipment: Shipment,
  product: Product,
): { carrier: Carrier; score: number; cost: number } | null {
  let best: { carrier: Carrier; score: number; cost: number } | null = null;

  for (const carrier of carriers) {
    const score = scoreCarrierForShipment(carrier, shipment, product);
    if (score < 50) {
      continue;
    }

    const cost = calculateShippingCost(shipment, product, carrier);
    if (best === null || cost < best.cost) {
      best = { carrier, score, cost };
    }
  }

  return best;
}

/** Count products for every category, including categories with no matches. */
export function countProductsByCategory(
  products: Product[],
): Record<ProductCategory, number> {
  const counts = Object.fromEntries(
    PRODUCT_CATEGORIES.map((category) => [category, 0]),
  ) as Record<ProductCategory, number>;

  for (const product of products) {
    counts[product.category] += 1;
  }

  return counts;
}

/** Calculate the total value of all inventory, rounded to two decimals. */
export function calculateTotalInventoryValue(products: Product[]): number {
  const total = products.reduce(
    (sum, product) => sum + product.stockQuantity * product.unitCostUSD,
    0,
  );
  return roundToTwoDecimals(total);
}

/** Calculate the average shipment distance; an empty list returns zero. */
export function calculateAverageShipmentDistance(
  shipments: Shipment[],
): number {
  if (shipments.length === 0) {
    return 0;
  }

  const totalDistance = shipments.reduce(
    (sum, shipment) => sum + shipment.destination.distanceKm,
    0,
  );
  return roundToTwoDecimals(totalDistance / shipments.length);
}

/** Group shipments under every status, including statuses with no matches. */
export function groupShipmentsByStatus(
  shipments: Shipment[],
): Record<ShipmentStatus, Shipment[]> {
  const groups: Record<ShipmentStatus, Shipment[]> = {
    Pending: [],
    Assigned: [],
    "In transit": [],
    Delivered: [],
    Failed: [],
  };

  for (const shipment of shipments) {
    groups[shipment.status].push(shipment);
  }

  return groups;
}

/** Return the most frequently used non-null carrier IDs. */
export function findTopCarriers(
  shipments: Shipment[],
  topN: number,
): Array<{ carrier: string; count: number }> {
  if (topN <= 0) {
    return [];
  }

  const counts = new Map<string, number>();
  for (const shipment of shipments) {
    if (shipment.carrierId !== null) {
      counts.set(shipment.carrierId, (counts.get(shipment.carrierId) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([carrier, count]) => ({ carrier, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, topN);
}

/** Sum stock per warehouse for one SKU; Adjustment has no sign convention yet and is excluded. */
export function calculateWarehouseStock(
  movements: InventoryMovement[],
  sku: string,
): Record<WarehouseLocation, number> {
  const stock = Object.fromEntries(
    WAREHOUSES.map((warehouse) => [warehouse, 0]),
  ) as Record<WarehouseLocation, number>;

  for (const movement of movements) {
    if (movement.sku !== sku) {
      continue;
    }
    switch (movement.type) {
      case "Inbound":
      case "TransferIn":
        stock[movement.warehouse] += movement.quantity;
        break;
      case "Outbound":
      case "TransferOut":
        stock[movement.warehouse] -= movement.quantity;
        break;
      case "Adjustment":
        break;
    }
  }

  return stock;
}

/** Build the TransferOut and TransferIn legs; throws when the origin lacks stock at that moment. */
export function createTransferMovements(
  request: TransferRequest,
  ledger: InventoryMovement[],
): [InventoryMovement, InventoryMovement] {
  if (request.origin === request.destination) {
    throw new Error("origin and destination must differ.");
  }

  const available = calculateWarehouseStock(ledger, request.sku)[request.origin];
  if (available < request.quantity) {
    throw new Error(
      `Insufficient stock at ${request.origin}: ${available} available, ${request.quantity} requested.`,
    );
  }

  const base = {
    sku: request.sku,
    quantity: request.quantity,
    reason: request.reason,
    timestamp: request.timestamp,
  };
  const legs: [InventoryMovement, InventoryMovement] = [
    {
      ...base,
      id: `TRF-${request.transferNumber}-OUT`,
      warehouse: request.origin,
      type: "TransferOut",
    },
    {
      ...base,
      id: `TRF-${request.transferNumber}-IN`,
      warehouse: request.destination,
      type: "TransferIn",
    },
  ];

  const check = validateTransferLegs(legs);
  if (!check.valid) {
    throw new Error(check.errors.join(" "));
  }

  return legs;
}
