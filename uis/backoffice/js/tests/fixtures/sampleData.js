export const sampleProducts = [
    {
        sku: "SHOE-BLK-42",
        name: "Zapatillas Negras Running - Talla 42",
        category: "Fashion",
        weightKg: 0.8,
        dimensions: { lengthCm: 35, widthCm: 22, heightCm: 12 },
        warehouse: "Los Angeles",
        stockQuantity: 45,
        minStockThreshold: 20,
        unitCostUSD: 35,
        isFragile: false,
        status: "Active",
    },
    {
        sku: "LAPTOP-DELL-15",
        name: "Laptop Dell 15 pulgadas",
        category: "Electronics",
        weightKg: 2.3,
        dimensions: { lengthCm: 40, widthCm: 28, heightCm: 3 },
        warehouse: "Zaragoza",
        stockQuantity: 8,
        minStockThreshold: 10,
        unitCostUSD: 650,
        isFragile: true,
        status: "Low stock",
    },
    {
        sku: "PERFUME-COCO-50",
        name: "Perfume Coco 50ml",
        category: "Cosmetics",
        weightKg: 0.3,
        dimensions: { lengthCm: 12, widthCm: 8, heightCm: 15 },
        warehouse: "Los Angeles",
        stockQuantity: 120,
        minStockThreshold: 30,
        unitCostUSD: 85,
        isFragile: true,
        status: "Active",
    },
];
export const sampleCarriers = [
    {
        id: "CAR-UPS",
        name: "UPS",
        operatesIn: ["United States"],
        baseRateUSD: 5,
        ratePerKgUSD: 1.2,
        ratePerKmUSD: 0.05,
        avgDeliveryDays: 3,
        onTimeRate: 88,
        maxWeightKg: 30,
        handlesFragile: true,
        acceptsPriority: ["Standard", "Express"],
    },
    {
        id: "CAR-SEUR",
        name: "SEUR",
        operatesIn: ["Spain"],
        baseRateUSD: 6.5,
        ratePerKgUSD: 1.5,
        ratePerKmUSD: 0.08,
        avgDeliveryDays: 2,
        onTimeRate: 92,
        maxWeightKg: 25,
        handlesFragile: true,
        acceptsPriority: ["Standard", "Express", "Same-day"],
    },
    {
        id: "CAR-DHL",
        name: "DHL Express",
        operatesIn: ["United States", "Spain"],
        baseRateUSD: 12,
        ratePerKgUSD: 2,
        ratePerKmUSD: 0.1,
        avgDeliveryDays: 1,
        onTimeRate: 95,
        maxWeightKg: 50,
        handlesFragile: true,
        acceptsPriority: ["Express", "Same-day"],
    },
];
export const sampleShipment = {
    id: "SH-2024-8821",
    sku: "LAPTOP-DELL-15",
    quantity: 1,
    origin: "Zaragoza",
    destination: {
        city: "Madrid",
        country: "Spain",
        postalCode: "28001",
        distanceKm: 320,
    },
    priority: "Express",
    declaredValueUSD: 650,
    carrierId: null,
    status: "Pending",
    createdAt: new Date("2024-03-15"),
};
export const sampleShipments = [
    { ...sampleShipment, carrierId: "CAR-SEUR" },
    {
        ...sampleShipment,
        id: "SH-2024-8822",
        carrierId: "CAR-DHL",
        status: "In transit",
        destination: { ...sampleShipment.destination, distanceKm: 450 },
    },
    {
        ...sampleShipment,
        id: "SH-2024-8823",
        carrierId: "CAR-SEUR",
        status: "Delivered",
        destination: { ...sampleShipment.destination, distanceKm: 0 },
    },
    {
        ...sampleShipment,
        id: "SH-2024-8824",
        carrierId: null,
        status: "Pending",
    },
];
export const sampleMovements = [
    {
        id: "MV-0001",
        sku: "LAPTOP-DELL-15",
        warehouse: "Zaragoza",
        type: "Inbound",
        quantity: 5,
        reason: "Restock",
        timestamp: new Date("2024-03-01"),
    },
    {
        id: "TRF-1-OUT",
        sku: "LAPTOP-DELL-15",
        warehouse: "Zaragoza",
        type: "TransferOut",
        quantity: 2,
        reason: "Rebalance",
        timestamp: new Date("2024-03-05"),
    },
    {
        id: "TRF-1-IN",
        sku: "LAPTOP-DELL-15",
        warehouse: "Los Angeles",
        type: "TransferIn",
        quantity: 2,
        reason: "Rebalance",
        timestamp: new Date("2024-03-05"),
    },
];
// Datos de ejemplo ampliados (30 productos, 4 transportistas, 50 envíos, movimientos vinculados).
// Son exports separados para no alterar los fixtures que usan los tests existentes.
const bulkCategories = ["Fashion", "Electronics", "Cosmetics", "Home", "Other"];
const bulkWarehouses = ["Los Angeles", "Zaragoza"];
export const bulkProducts = Array.from({ length: 30 }, (_, i) => {
    const n = i + 1;
    const stockQuantity = (n * 7) % 60;
    const minStockThreshold = 10 + (n % 4) * 5;
    const status = stockQuantity < minStockThreshold ? "Low stock" : "Active";
    return {
        sku: `BULK-${String(n).padStart(3, "0")}`,
        name: `Producto de prueba ${n}`,
        category: bulkCategories[i % bulkCategories.length],
        weightKg: Number((0.2 + (n % 10) * 0.35).toFixed(2)),
        dimensions: { lengthCm: 10 + n, widthCm: 8 + (n % 12), heightCm: 4 + (n % 9) },
        warehouse: bulkWarehouses[i % bulkWarehouses.length],
        stockQuantity,
        minStockThreshold,
        unitCostUSD: 10 + n * 3,
        isFragile: n % 3 === 0,
        status,
    };
});
export const bulkCarriers = [
    {
        id: "CAR-FEDEX",
        name: "FedEx",
        operatesIn: ["United States"],
        baseRateUSD: 7,
        ratePerKgUSD: 1.4,
        ratePerKmUSD: 0.06,
        avgDeliveryDays: 2,
        onTimeRate: 90,
        maxWeightKg: 30,
        handlesFragile: true,
        acceptsPriority: ["Standard", "Express"],
    },
    {
        id: "CAR-USPS",
        name: "USPS",
        operatesIn: ["United States"],
        baseRateUSD: 4.5,
        ratePerKgUSD: 1,
        ratePerKmUSD: 0.04,
        avgDeliveryDays: 4,
        onTimeRate: 85,
        maxWeightKg: 20,
        handlesFragile: false,
        acceptsPriority: ["Standard"],
    },
    {
        id: "CAR-CORREOS",
        name: "Correos Express",
        operatesIn: ["Spain"],
        baseRateUSD: 4,
        ratePerKgUSD: 1.1,
        ratePerKmUSD: 0.07,
        avgDeliveryDays: 3,
        onTimeRate: 84,
        maxWeightKg: 30,
        handlesFragile: true,
        acceptsPriority: ["Standard", "Express"],
    },
    {
        id: "CAR-GLS",
        name: "GLS",
        operatesIn: ["Spain"],
        baseRateUSD: 5.5,
        ratePerKgUSD: 1.3,
        ratePerKmUSD: 0.07,
        avgDeliveryDays: 2,
        onTimeRate: 93,
        maxWeightKg: 25,
        handlesFragile: true,
        acceptsPriority: ["Standard", "Express", "Same-day"],
    },
];
// Distancias aproximadas desde el almacén de origen de cada país.
const bulkDestinations = {
    "United States": [
        { city: "San Diego", country: "United States", postalCode: "92101", distanceKm: 190 },
        { city: "Phoenix", country: "United States", postalCode: "85001", distanceKm: 570 },
        { city: "Las Vegas", country: "United States", postalCode: "89101", distanceKm: 430 },
    ],
    Spain: [
        { city: "Madrid", country: "Spain", postalCode: "28001", distanceKm: 325 },
        { city: "Barcelona", country: "Spain", postalCode: "08001", distanceKm: 300 },
        { city: "Valencia", country: "Spain", postalCode: "46001", distanceKm: 320 },
    ],
};
const bulkStatuses = ["Pending", "Assigned", "In transit", "Delivered", "Failed"];
export const bulkShipments = Array.from({ length: 50 }, (_, i) => {
    const n = i + 1;
    const product = bulkProducts[(n * 7) % bulkProducts.length];
    const origin = product.warehouse;
    const country = origin === "Los Angeles" ? "United States" : "Spain";
    const pool = bulkCarriers.filter((carrier) => carrier.operatesIn.includes(country));
    const carrier = pool[n % pool.length];
    const destinations = bulkDestinations[country];
    const status = bulkStatuses[n % bulkStatuses.length];
    const quantity = 1 + (n % 5);
    return {
        id: `SH-2026-${String(n).padStart(4, "0")}`,
        sku: product.sku,
        quantity,
        origin,
        destination: destinations[n % destinations.length],
        priority: carrier.acceptsPriority[n % carrier.acceptsPriority.length],
        declaredValueUSD: product.unitCostUSD * quantity,
        carrierId: status === "Pending" ? null : carrier.id,
        status,
        createdAt: new Date(Date.UTC(2026, 9, 1 + n)),
    };
});
// Entrada inicial de cada producto: el id usa el SKU y el reason indica el origen.
const bulkInbound = bulkProducts.map((product, i) => ({
    id: `MV-IN-${product.sku}`,
    sku: product.sku,
    warehouse: product.warehouse,
    type: "Inbound",
    quantity: product.minStockThreshold,
    reason: "Reposición inicial",
    timestamp: new Date(Date.UTC(2026, 8, 1 + i)),
}));
// Salida por envío: el id incluye el envío, el sku el producto y el reason el transportista.
const bulkOutbound = bulkShipments
    .filter((shipment) => shipment.carrierId !== null)
    .map((shipment) => ({
    id: `MV-${shipment.id}-OUT`,
    sku: shipment.sku,
    warehouse: shipment.origin,
    type: "Outbound",
    quantity: shipment.quantity,
    reason: `Envío ${shipment.id} (${shipment.carrierId})`,
    timestamp: shipment.createdAt,
}));
export const bulkMovements = [...bulkInbound, ...bulkOutbound];
