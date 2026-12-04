/** Return products stored in the specified warehouse. */
export function filterProductsByWarehouse(products, warehouse) {
    return products.filter((product) => product.warehouse === warehouse);
}
/** Return products that belong to the specified category. */
export function filterProductsByCategory(products, category) {
    return products.filter((product) => product.category === category);
}
/** Return products at or below their minimum stock threshold. */
export function filterLowStockProducts(products) {
    return products.filter((product) => product.stockQuantity <= product.minStockThreshold);
}
/** Sort products by stock quantity without mutating the input array. */
export function sortProductsByStock(products, order) {
    const direction = order === "asc" ? 1 : -1;
    return [...products].sort((a, b) => direction * (a.stockQuantity - b.stockQuantity));
}
/** Sort carriers by on-time delivery rate without mutating the input array. */
export function sortCarriersByReliability(carriers, order) {
    const direction = order === "asc" ? 1 : -1;
    return [...carriers].sort((a, b) => direction * (a.onTimeRate - b.onTimeRate));
}
