# GGE Storm & Dungeons — HIS1

Tracker no oficial para **HIS1 (Hispanoamérica 1, `EmpireEx_25`)**, enfocado en las Islas
Tempestuosas (fortalezas e islas de recursos) y en las Fortalezas (dungeons, cooldowns e
historial de ataques).

- **Demo:** https://maelvyr.github.io/gge-storm-dungeons/
- **Repositorio:** https://github.com/Maelvyr/gge-storm-dungeons

## Qué incluye

- Mapa y listado de fortalezas e islas de la tormenta.
- Estado, ocupante, alianza, ataques restantes y disponibilidad observada.
- Dungeons por reino, cooldowns, ataques e historial por jugador.
- Nombres y alianzas actualizados desde una fuente pública de clasificaciones.
- Auto-refresh de las páginas mientras la pestaña está visible.

## Stack

- **Frontend:** Angular 20 estático, desplegado en GitHub Pages.
- **Datos:** Supabase (Postgres, RLS y vistas de solo lectura).
- **Collector:** Node.js + TypeScript, con Supabase `service_role`.
- **Bridge del juego:** un proceso compatible con [`empire-api`](https://github.com/danadum/empire-api)
  que mantiene la sesión WebSocket. No está incluido en este repositorio.

## Estructura

```text
apps/
  web/            Angular 20
  collector/      collector de storm, dungeons, historial y nombres
supabase/
  migrations/     schema, vistas, RLS y RPCs
  seed/           datos iniciales
scripts/          utilidades y tests
docs/             documentación operativa
.github/          CI y despliegue de Pages
```

## Inicio rápido

1. Requisitos: Node.js 22+ y un proyecto de Supabase.
2. Copiá `.env.example` a `.env` y completá las claves de Supabase y del bridge.
3. Aplicá las migraciones:

```bash
npm run db:apply
```

4. Instalá dependencias y compilá el collector:

```bash
npm --prefix apps/collector install
npm --prefix apps/web install
npm --prefix apps/collector run build
```

5. Configurá un bridge `empire-api` compatible y apuntá `GGE_API_URL` a su URL con el path
   secreto. El collector no incluye ni arranca el bridge.
6. Levantá el collector y el frontend:

```bash
npm run collector
npm run web          # http://127.0.0.1:4300
```

Rutas del frontend: `/storm-tracker` y `/dungeons`.

## Deploy

- **Supabase:** aplicá las migraciones con `npm run db:apply`.
- **Frontend:** el workflow de Pages publica `apps/web/dist/browser` en cada push a `main`.
- **Collector:** proceso Node self-hosted; configurá las variables de `.env` y mantené el
  bridge accesible por `GGE_API_URL`.

## Tests

```bash
npm run test:permissions
npm run test:init-plan
npm run test:smoke
```

`test:smoke` usa Chrome headless (o `CHROME_BIN`). Por defecto prueba el frontend local en
`http://127.0.0.1:4300`; podés apuntarlo a la demo con `SMOKE_URL`.

## Créditos

- Diseño, componentes y modelo de datos originales:
  [gge-tracker](https://github.com/gge-tracker/gge-tracker) y sus contributors (Apache-2.0).
- Bridge base: [danadum/empire-api](https://github.com/danadum/empire-api) (ISC) y
  [danadum/gge-browser](https://github.com/danadum/gge-browser) para la etapa con Chrome.
- Goodgame Empire y sus assets pertenecen a Goodgame Studios / Stillfront.
- Angular, Supabase, Node.js, Express, Bootstrap, Chart.js, Leaflet y Font Awesome.
- Mantenimiento: [Maelvyr](https://github.com/Maelvyr).

## Licencia y aviso

El código de este repositorio está bajo **Apache-2.0** (ver [`LICENSE`](LICENSE)). Los
proyectos y assets de terceros conservan sus propias licencias.

Proyecto **no oficial** y sin afiliación con Goodgame Studios / Stillfront. Usá una cuenta
dedicada para el collector y hacelo bajo tu responsabilidad.
