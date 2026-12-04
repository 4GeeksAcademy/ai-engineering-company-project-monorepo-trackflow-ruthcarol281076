# SPEC — Página de pruebas manuales del backoffice

## 1. Resumen y objetivos

| Campo | Definición |
|---|---|
| Producto | Página HTML con Tailwind CSS para probar manualmente las utilidades de `src/` |
| Estado | Implementada y verificada en navegador y Codespaces |
| Idioma fuente | Español |
| Referencia de funciones | [`../../src/SPEC.es.md`](../../src/SPEC.es.md) |
| Objetivo | Ejecutar filtros, búsquedas, ordenamientos y reportes desde el navegador y mostrar sus resultados de forma clara |
| Fuera de alcance | API, persistencia, autenticación, integraciones reales con transportistas y datos operativos |

La página es una herramienta de prueba. No modifica `src/`, no guarda estado entre sesiones y usa únicamente datos de ejemplo.

## 2. Decisiones de implementación

### DB-01 — Servidor local

Se mantiene el comando ya documentado en [`README.es.md`](./README.es.md):

```bash
cd uis/backoffice
python3 -m http.server 8081
```

Python publica en todas las interfaces por defecto, por lo que Codespaces puede reenviar el puerto 8081. El puerto 8080 queda reservado para el sitio corporativo.

### DB-02 — Carga de utilidades en el navegador

Las utilidades de `src/` están escritas en TypeScript con importaciones `.js` para ESM `NodeNext`. El navegador no ejecuta TypeScript, por lo que la página requiere módulos JavaScript generados a partir de `src/utils/`, `src/types/` y `src/tests/fixtures/sampleData.ts`.

**Decisión:** se usa `tsc` con `outDir`. `typescript` ya es una dependencia de desarrollo de `src/`, por lo que no se añade ninguna dependencia nueva, y `tsc` conserva los sufijos `.js` de `NodeNext`. La configuración de `src/tsconfig.json` no cambia. La salida generada debe estar dentro de `uis/backoffice/js/` para que el servidor local la sirva.

### DB-03 — Tailwind CSS

La página usa Tailwind CSS por CDN, con la misma configuración de colores y tipografías que [`index.html`](./index.html).

## 3. Estructura prevista

```text
uis/backoffice/
├── index.html
├── test-utils.html
├── js/                      # salida generada desde src/ (tsc con outDir, DB-02)
├── SPEC.es.md
├── SPEC.md
├── PLAN.es.md
├── PLAN.md
├── README.es.md
└── README.md
```

## 4. Requisitos funcionales

### RF-01 — Página de pruebas

`test-utils.html` muestra una sección por grupo de funciones, con formularios y botones de ejecución. La sección de transferencias crea pares `TransferOut`/`TransferIn` con `createTransferMovements`, muestra el stock por almacén y lista los pares registrados.

### RF-02 — Operaciones disponibles

- **Filtrar:** productos por almacén, por categoría y con stock bajo (`filterProductsByWarehouse`, `filterProductsByCategory`, `filterLowStockProducts`).
- **Buscar:** producto por SKU sin distinguir mayúsculas, envío por ID y búsqueda binaria por peso (`findProductBySKU`, `findShipmentById`, `binarySearchProductByWeight`). La búsqueda binaria solo se ejecuta con pesos en orden ascendente y debe indicarlo al usuario.
- **Ordenar:** productos por stock y transportistas por fiabilidad, en orden ascendente o descendente (`sortProductsByStock`, `sortCarriersByReliability`).
- **Generar reportes:** conteo por categoría, valor total de inventario, distancia media de envíos, agrupación por estado, transportistas más usados y selección de mejor transportista (`countProductsByCategory`, `calculateTotalInventoryValue`, `calculateAverageShipmentDistance`, `groupShipmentsByStatus`, `findTopCarriers`, `selectBestCarrier`).
- **Validar:** productos, envíos y transportistas (`validateProduct`, `validateShipment`, `validateCarrier`).

### RF-03 — Presentación de resultados

Cada operación muestra en su panel:

- Los parámetros usados.
- El resultado en formato legible (tabla para listas, JSON con sangría para objetos).
- Un mensaje explícito cuando el resultado está vacío o es `null` / `-1`.
- Un mensaje de error si la entrada no es válida (por ejemplo, un peso no numérico).

### RF-04 — Datos de ejemplo

La página importa los datos de ejemplo `bulk*` (30 productos, 4 transportistas, 50 envíos y sus movimientos) desde `js/tests/fixtures/sampleData.js`, generado por `npm run build:browser` a partir de `src/tests/fixtures/sampleData.ts`. Tras cambiar el fixture, hay que regenerar `js/`. Los formularios permiten modificar los valores, pero los cambios no persisten al recargar la página. Las transferencias se guardan en un libro en memoria que se reinicia al recargar. Las operaciones no deben mutar los datos de ejemplo.

### RF-05 — Ejecución local

La página debe abrirse con el servidor de la decisión DB-01 en `http://localhost:8081/test-utils.html`, sin pasos adicionales distintos de la generación de `js/` cuando esté definida.

## 5. Criterios de aceptación

- [x] `test-utils.html` existe y carga Tailwind CSS sin errores en consola (la advertencia de Tailwind CDN sobre producción se acepta: herramienta de prueba).
- [x] Hay controles para filtrar, buscar, ordenar y generar reportes.
- [ ] Cada operación muestra su resultado en la interfaz, incluido el caso vacío.
- [ ] Las entradas inválidas muestran un mensaje de error y no interrumpen la página.
- [ ] Las operaciones no mutan los datos de ejemplo.
- [ ] La página se sirve con el comando de DB-01 y funciona en Codespaces.
- [x] Los README de `uis/backoffice` documentan la página, el comando de generación y el comando de servidor.

## 6. Guía de calidad

- Mantener la página sin frameworks adicionales; usar JavaScript de módulos y Tailwind CSS.
- No duplicar reglas de negocio en la interfaz; toda lógica proviene de `src/`.
- Mantener el estilo visual de `index.html`.
