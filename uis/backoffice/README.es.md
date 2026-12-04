# Backoffice de TrackFlow

Aplicación interna inicial para visualizar la operación de TrackFlow. Esta primera versión es un skeleton estático: separa el layout del backoffice de la web pública y deja preparados los espacios para conectar inventario, envíos, incidencias y actividad operativa.

## Qué incluye

- Vista de entrada en `/` con bienvenida contextual para operaciones.
- Navegación propia de backoffice, independiente de `uis/website/`.
- Tarjetas de métricas y tabla de almacenes con datos demostrativos tomados de `CONTEXT.md`.
- Estados vacíos para envíos y timeline, sin API ni persistencia.
- Diseño responsive para escritorio y móvil.
- Tailwind CSS por CDN y estilos CSS locales para variables, animaciones y estados.

## Ejecutar localmente

Desde esta carpeta:

```bash
cd uis/backoffice
python3 -m http.server 8081
```

Después abre `http://localhost:8081` en el navegador. El puerto `8080` queda reservado para la web corporativa.

## Página de pruebas manuales

`test-utils.html` permite ejecutar manualmente las utilidades de [`src/`](../../src/README.es.md) (filtrar, buscar, ordenar, reportes, validación y transferencias de inventario) con los datos `bulk*` de `src/tests/fixtures/sampleData.ts`. Las transferencias se registran en memoria y se pierden al recargar la página. Requiere conexión a internet para Tailwind CSS por CDN. La advertencia de consola del CDN sobre producción se acepta. Especificación: [`SPEC.es.md`](./SPEC.es.md). Plan: [`PLAN.es.md`](./PLAN.es.md).

Los módulos de `js/` son salida generada. Tras cambiar `src/`, regenéralos con:

```bash
cd src
npm run build:browser
```

Después abre `http://localhost:8081/test-utils.html`.

## Próximos pasos

- Conectar una API bajo `services/` para inventario y envíos.
- Sustituir los datos demostrativos por respuestas tipadas.
- Añadir autenticación y autorización por área o cliente.
- Incorporar pruebas de accesibilidad y comportamiento responsive.

Los datos visibles en esta versión son demostrativos y no representan datos operativos reales.
