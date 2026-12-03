# TrackFlow — Logística transfronteriza de última milla

## 1. Cabecera e identificación

Proyecto de **TrackFlow**, empresa de logística y gestión de almacenes fundada en 2009 que opera entre Los Ángeles (Estados Unidos) y Zaragoza (España). Incluye un sitio corporativo público, un frontend inicial de backoffice, una aplicación interna de seguimiento de candidaturas ([`uis/talent-pipeline-tracker/`](./uis/talent-pipeline-tracker/README.es.md)) y un paquete TypeScript en [`src/`](./src/README.es.md) con modelos y funciones de dominio.

> Proyecto de **AI Engineering · 4Geeks Academy**. Las interfaces del sitio y del backoffice son estáticas y demostrativas: no se conectan a APIs ni incluyen autenticación o persistencia. El Talent Pipeline Tracker consume la API REST del tracker de 4Geeks; no incluye autenticación.

[Guía general del proyecto](./instructions-project.es.md) · [Briefing de TrackFlow](./BRIEFING.es.md)

---

## 2. Tabla de contenidos

- [Características principales](#3-características-principales)
- [Tecnologías utilizadas](#4-tecnologías-utilizadas)
- [Requisitos previos e instalación](#5-requisitos-previos-e-instalación)
- [Guía de uso](#6-guía-de-uso)
- [Estructura del proyecto](#7-estructura-del-proyecto)
- [Hoja de ruta](#8-hoja-de-ruta)
- [Cómo contribuir](#9-cómo-contribuir)
- [Licencia](#10-licencia)
- [Créditos y agradecimientos](#11-créditos-y-agradecimientos)

## 3. Características principales

- Landing corporativa responsive en español, con secciones de servicios, operación, seguimiento y contacto.
- Formulario de contacto en una página independiente (`application.html`), con validación del navegador y confirmación visual simulada.
- Consulta de seguimiento demostrativa: acepta un código de envío y presenta un estado generado en el navegador; no consulta transportistas.
- Ventana modal de acceso y registro con validación básica en el cliente; no crea cuentas ni inicia sesiones reales.
- Frontend inicial de backoffice corporativo, responsive y separado de la web pública, con navegación para resumen operativo, almacenes, envíos e incidencias.
- Dashboard del backoffice con indicadores de ejemplo, tabla comparativa de los almacenes de Los Ángeles y Zaragoza, señales operativas y estados vacíos para módulos aún no conectados.
- El backoffice identifica explícitamente sus datos como demostrativos; sus indicadores no proceden de sistemas operativos reales.
- Página de pruebas manuales en `uis/backoffice/test-utils.html`, que ejecuta las utilidades de `src/` con los datos de ejemplo `bulk*` (30 productos, 4 transportistas, 50 envíos y sus movimientos). No persiste cambios.
- Paquete `src/` con modelos, funciones puras y pruebas Vitest. No es un backend.
- Talent Pipeline Tracker: aplicación interna de People & Talent (Next.js) para ver, filtrar y buscar candidaturas, consultar su detalle, cambiar estado y etapa, gestionar notas y registrar o editar candidaturas, contra la API del tracker de 4Geeks.
- Contenido de marca basado en el briefing: logística transfronteriza, almacenes en Los Ángeles y Zaragoza, gestión de transportistas y devoluciones.
- Las interfaces HTML no requieren instalar paquetes para servirse localmente. El Talent Pipeline Tracker sí (ver sección 5).

## 4. Tecnologías utilizadas

- **HTML5** para las páginas y su estructura semántica.
- **CSS** integrado para estilos, diseño responsive, animaciones y accesibilidad de movimiento reducido.
- **JavaScript nativo** integrado para navegación, formularios, seguimiento demostrativo, modales y notificaciones.
- **Tailwind CSS vía CDN** para utilidades de estilo en ambas interfaces. Se necesita conexión a internet para cargarlo.
- **Google Fonts** (`DM Sans` y `Space Grotesk`) en el backoffice, cargadas desde Google Fonts.
- **Python 3** como servidor HTTP local opcional para desarrollo y previsualización.

- **TypeScript**, **Vitest** y **npm** solo en `src/`. Las interfaces HTML no los necesitan para servirse. `npm run build:browser` genera los módulos de `test-utils.html`.
- **Next.js 16** (App Router), **React 19**, **TypeScript** y **Tailwind CSS 4** en `uis/talent-pipeline-tracker/`, con **npm**. Sin librerías externas de gestión de estado.

No hay backend ni base de datos propios. El Talent Pipeline Tracker consume la API externa del tracker de 4Geeks. Las interfaces HTML no tienen gestor de paquetes propio.

## 5. Requisitos previos e instalación

### Requisitos

- Navegador web moderno.
- Python 3 para ejecutar el servidor local recomendado.
- Node.js 20.9 o superior (recomendado 22 LTS) y npm para el Talent Pipeline Tracker.
- Conexión a internet para cargar Tailwind CSS desde su CDN y las imágenes remotas incluidas en la página.

### Obtener el proyecto

Clona el repositorio y entra en la carpeta raíz:

```bash
git clone <URL_DEL_REPOSITORIO>
cd <CARPETA_DEL_REPOSITORIO>
```

Si ya tienes el repositorio, abre una terminal en su carpeta raíz.

### Iniciar las interfaces localmente

Inicia cada interfaz en una terminal independiente desde la raíz del repositorio.

**Web corporativa pública** — puerto `8080`:

```bash
cd uis/website
python3 -m http.server 8080
```

Abre <http://localhost:8080/>.

**Backoffice interno** — puerto `8081`, en otra terminal:

```bash
cd uis/backoffice
python3 -m http.server 8081
```

Abre <http://localhost:8081/> y, para las utilidades, <http://localhost:8081/test-utils.html>. Para detener cualquiera de los servidores, vuelve a su terminal y pulsa `Ctrl+C`.

**Talent Pipeline Tracker** — puerto `3000`, en otra terminal. Antes de arrancarlo, crea `uis/talent-pipeline-tracker/.env.local` (no se versiona) con la URL de la API:

```bash
cd uis/talent-pipeline-tracker
echo "NEXT_PUBLIC_API_URL=https://playground.4geeks.com/tracker/api/v1" > .env.local
npm install
npm run dev
```

Abre <http://localhost:3000/>. Si falta `NEXT_PUBLIC_API_URL`, la aplicación muestra un error explícito al cargar la configuración.

Consulta las guías de la [web corporativa](./uis/website/README.es.md), el [backoffice](./uis/backoffice/README.es.md), el [Talent Pipeline Tracker](./uis/talent-pipeline-tracker/README.es.md) y el [paquete `src/`](./src/README.es.md).

## 6. Guía de uso

- La página principal se sirve en `/` o `/index.html`.
- El formulario de contacto está disponible en `/application.html` y también desde el enlace de contacto de la landing.
- Usa los enlaces de navegación para saltar a servicios, información operativa, seguimiento y contacto.
- El formulario de seguimiento muestra una respuesta de demostración a partir del código introducido; no representa datos en vivo.
- Los botones del portal abren un modal de acceso o registro. El envío solo muestra una confirmación simulada y no guarda credenciales ni crea usuarios.
- El formulario de contacto valida campos en el navegador y muestra una confirmación visual; no transmite ni almacena la solicitud.
- En el backoffice, navega entre el resumen operativo, los almacenes, los envíos y las incidencias. Los indicadores y estados mostrados son ejemplos; los módulos de envíos y actividad no presentan eventos reales porque aún no existe una API conectada.
- `test-utils.html` prueba filtros, búsquedas, ordenamientos, reportes, validación y transferencias sobre los datos `bulk*`. Las transferencias se pierden al recargar.
- El Talent Pipeline Tracker (`http://localhost:3000/`) muestra el listado de candidaturas con filtros, búsqueda y paginación. Desde el detalle se cambian estado y etapa, se gestionan notas y se registran o editan candidaturas en modales. Los datos vienen de la API configurada en `.env.local`.

## 7. Estructura del proyecto

```text
.
├── README.md                     # Guía del proyecto en inglés
├── README.es.md                  # Esta guía en español
├── BRIEFING.md                   # Contexto de TrackFlow en inglés
├── BRIEFING.es.md                # Contexto de TrackFlow en español
├── instructions-project.md       # Guía general del proyecto en inglés
├── instructions-project.es.md    # Guía general del proyecto en español
├── src/                          # Modelos, utilidades y pruebas; ver src/README.es.md
├── uis/
│   ├── README.md                 # Orientación sobre interfaces
│   ├── backoffice/
│   │   ├── index.html            # Dashboard estático de operaciones
│   │   ├── test-utils.html       # Pruebas manuales de src/ con datos bulk*
│   │   ├── README.md             # Documentación del backoffice en inglés
│   │   └── README.es.md          # Documentación del backoffice en español
│   ├── talent-pipeline-tracker/  # Aplicación Next.js de candidaturas; ver su README.es.md
│   └── website/
│       ├── index.html            # Landing corporativa y demostraciones interactivas
│       └── application.html      # Formulario de contacto
├── agents/                       # Estructura y plantilla para futuros agentes
├── data/                         # Espacio para datos, pipelines y evaluación
├── docs/                         # Documentación transversal
├── infra/                        # Espacio para infraestructura y despliegue
├── mcps/                         # Espacio para servidores MCP
├── packages/                     # Paquetes compartidos
├── scripts/                      # Scripts de ayuda
├── services/                     # Espacio para servicios y API
├── shared/                       # Recursos compartidos
├── skills/                       # Instrucciones y capacidades reutilizables
├── workflows/                    # Espacio para automatizaciones
└── internal/                     # Herramientas internas de desarrollo
```

Las carpetas de agentes, datos, servicios y automatización son parte de la estructura del proyecto; su presencia no implica que haya sistemas de producción implementados.

## 8. Hoja de ruta

Las siguientes capacidades corresponden a necesidades descritas en el briefing de TrackFlow; son objetivos posibles y no funcionalidades disponibles en la web actual:

- Crear una API unificada de inventario para los almacenes de Los Ángeles y Zaragoza y automatizar la ingesta de pedidos.
- Integrar transportistas para asignación, agregación de eventos de seguimiento y medición de rendimiento.
- Desarrollar flujos de logística inversa, reglas de aprobación y herramientas de inspección asistida por IA.
- Incorporar una base de conocimiento y un agente de atención al cliente para consultas frecuentes.
- Unificar datos operativos y añadir telemetría, paneles e informes ejecutivos.
- Conectar los formularios, el portal y el seguimiento con servicios reales cuando existan backend, almacenamiento y políticas de seguridad.

## 9. Cómo contribuir

1. Revisa el [briefing de TrackFlow](./BRIEFING.es.md) y las instrucciones generales en [`instructions-project.es.md`](./instructions-project.es.md).
2. Trabaja dentro de la carpeta responsable de la funcionalidad. Para la web, usa `uis/website/`; para el backoffice, `uis/backoffice/`; para el seguimiento de candidaturas, `uis/talent-pipeline-tracker/`; para modelos y utilidades, `src/`.
3. Mantén los datos de negocio coherentes con el briefing y señala claramente las simulaciones; no presentes métricas o integraciones ficticias como datos reales.
4. Comprueba las páginas en un navegador y prueba los enlaces, formularios y diseños en pantallas pequeñas y grandes.
5. Documenta las nuevas funcionalidades, requisitos de ejecución e integraciones en el README correspondiente.

## 10. Licencia

No se especifica una licencia de software en este repositorio. El material de plantilla original indica que es mantenido por 4Geeks Academy para el track de AI Engineering y está destinado al uso exclusivo del programa. Consulta con los responsables del proyecto antes de reutilizar o distribuir el contenido.

## 11. Créditos y agradecimientos

- **TrackFlow** es el escenario empresarial descrito en el briefing de este proyecto.
- **4Geeks Academy**, por el marco formativo y la plantilla del proyecto transversal.
- La hoja de estilos Tailwind CSS se carga desde su CDN; las imágenes de testimonios proceden de Unsplash.

Consulta el [briefing en español](./BRIEFING.es.md) para conocer el contexto empresarial y los retos planteados para TrackFlow.
