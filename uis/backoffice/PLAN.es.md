# PLAN — Página de pruebas manuales del backoffice

Este plan organiza el trabajo descrito en [`SPEC.es.md`](./SPEC.es.md). Es un plan de ejecución; no indica que la página o la generación de `js/` estén implementadas.

**Estado actual:** fases 1, 2, 3 y 5 completadas. Fase 4: panel de transferencias implementado (pasos 4 a 6); carga sin errores en navegador y reenvío del puerto 8081 en Codespaces verificados. La advertencia de consola de Tailwind CDN sobre producción se acepta para esta herramienta de prueba.

## Fases

### Fase 1 — Decidir el método de carga (completada: tsc con outDir)

1. Comparar `tsc` con `outDir` frente a esbuild para generar módulos ESM desde `src/`.
2. Registrar la decisión en `SPEC.es.md` (DB-02) y en `SPEC.md`.
3. Criterio de decisión: menor número de dependencias nuevas, compatibilidad con los imports `.js` existentes y no modificar la configuración de pruebas de `src/`.

### Fase 2 — Generar módulos para el navegador (completada)

1. Añadir el comando de generación según el método elegido, con salida en `uis/backoffice/js/`.
2. Verificar que los imports de `src/utils/` resuelven en el navegador.
3. Confirmar que `npm test` y `npm run typecheck` en `src/` siguen pasando.

### Fase 3 — Crear la página de pruebas (completada)

1. Crear `test-utils.html` con Tailwind CSS por CDN y la configuración visual de `index.html`.
2. Implementar un panel por grupo: filtrar, buscar, ordenar, reportes y validación.
3. Mostrar parámetros, resultado y mensajes de vacío o error en cada panel.

### Fase 4 — Verificación manual (parcial)

1. Servir la página con `python3 -m http.server 8081` desde `uis/backoffice`.
2. Probar cada operación con datos de ejemplo, incluidos casos vacíos y entradas inválidas.
3. Comprobar en Codespaces el reenvío del puerto 8081 (verificado).
4. Añadir la sección `6. Transferencias` en `test-utils.html`, con formulario (almacén origen, almacén destino, SKU, cantidad), botón de creación, botón de stock por almacén y zonas de resultado y error.
5. Conectar el formulario con `createTransferMovements` y `calculateWarehouseStock` desde `js/utils/transformations.js`, con un libro de movimientos en memoria inicializado con datos de ejemplo.
6. Mostrar los pares `TRF-<n>-OUT` / `TRF-<n>-IN` agrupados por número.
7. Verificar a mano: transferencia correcta, mismo origen y destino, stock insuficiente y SKU con stock en otro almacén.

### Fase 5 — Documentación (completada)

1. Actualizar `README.es.md` y `README.md` con la página, el comando de generación y el comando de servidor.
2. Marcar los criterios de `SPEC.es.md` y `SPEC.md` solo después de verificarlos.

## Riesgos

- La salida generada en `js/` puede quedar desactualizada si cambia `src/`; el comando de generación debe ejecutarse tras cada cambio.
- Tailwind por CDN requiere conexión a internet, igual que `index.html`.
- `test-utils.html` importa los datos de ejemplo `bulk*` desde `js/tests/fixtures/sampleData.js`, generado por `npm run build:browser` a partir de `src/tests/fixtures/sampleData.ts`. Tras cambiar el fixture, hay que regenerar `js/`.
- El panel de transferencias usa un libro en memoria que se reinicia al recargar la página; no persiste nada.
