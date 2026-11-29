# Talent Pipeline Tracker

Aplicación web de TrackFlow inicializada con Next.js, TypeScript, Tailwind CSS y ESLint, usando App Router.

Versión en inglés: [README.md](./README.md)

## Stack

- Next.js 16 (App Router)
- React 19
- TypeScript 5
- Tailwind CSS 4
- ESLint (configuración de `eslint-config-next`)

## Requisitos

- Node.js 20.9 o superior (recomendado: 22 LTS)
- npm

## Puesta en marcha

```bash
cd uis/talent-pipeline-tracker
npm install
npm run dev
```

La aplicación queda disponible en [http://localhost:3000](http://localhost:3000).

## Scripts

| Comando         | Descripción                              |
| --------------- | ---------------------------------------- |
| `npm run dev`   | Servidor de desarrollo                   |
| `npm run build` | Build de producción                      |
| `npm run start` | Sirve el build de producción             |
| `npm run lint`  | Ejecuta ESLint                           |

## Estructura

- `app/`: rutas y layout de la aplicación (App Router).
- `public/`: archivos estáticos.
- `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`: configuración del proyecto.

## Estado

Proyecto recién inicializado con la plantilla por defecto de `create-next-app`. Aún no contiene funcionalidad específica del pipeline de talento.
