# Runbook operativo

## Local

```bash
cp .env.example .env
npm run db:apply
npm --prefix apps/collector install
npm --prefix apps/web install
npm --prefix apps/collector run build
npm run collector
npm run web          # http://127.0.0.1:4300
```

El collector necesita un bridge compatible con
[`empire-api`](https://github.com/danadum/empire-api) accesible en `GGE_API_URL`. Este
repositorio no incluye el bridge.

## Comprobaciones

```bash
curl -s "$GGE_API_URL/../status"
curl -s "$GGE_API_URL/../ready"
```

En Supabase, revisar las vistas públicas `v_storm_meta`, `v_storm_forts`, `v_storm_isles`,
`v_dungeons`, `v_dungeons_meta` y `v_dungeons_history`.

## Collector y tareas

El collector corre como proceso Node. No arranca la API del juego ni un navegador. Las tareas
y sus horarios se configuran en `.env`.

Si el bridge o el juego dejan de responder, el collector registra el error en `scrape_runs` y
el proceso puede detenerse. No reintentar el login en loop.

## Tests

```bash
npm run test:permissions
npm run test:init-plan
npm run test:smoke
```

`test:smoke` requiere Chrome headless o `CHROME_BIN`; por defecto prueba
`http://127.0.0.1:4300`, o la URL de `SMOKE_URL`.

## Pages

El workflow `.github/workflows/pages.yml` compila con `--base-href=/gge-storm-dungeons/`,
reescribe rutas absolutas y publica la SPA en GitHub Pages. Los deep links pueden devolver
404 de Pages y aun así cargar la SPA mediante `404.html`.

## Seguridad

- `anon` solo lee las vistas públicas; las tablas base usan RLS.
- `service_role` vive únicamente en el entorno del collector.
- No exponer el bridge, sus tokens ni la sesión del juego en el frontend.
