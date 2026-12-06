# Frontend upstream sync

`apps/web-next` is the full official `gge-tracker-frontend` (Angular 22) with only
the HIS1 storm/dungeons routes and a local Supabase data adapter.

The upstream base is pinned in `frontend-upstream.json`. To update:

```bash
node scripts/sync-frontend-upstream.mjs --ref <upstream-commit>
node scripts/sync-frontend-upstream.mjs --ref <upstream-commit> --apply
```

The script extracts the old pinned frontend and the target frontend, then does a
3-way merge per file. Local changes are kept, upstream changes are applied, and
real conflicts are reported. Resolve only the conflicts, then run:

```bash
cd apps/web-next
npm ci
npm test
npm run build
```

Finally verify both pages against production data before merging. The script
updates the pin only after a conflict-free apply.

Custom surface (kept as small as possible):

- `src/app/app.routes.ts` and `src/app/components/sidebar/site-navigation.ts`
- `src/environments/environment*.ts`
- `src/app/services/api-rest.service.ts` (Supabase delegation for six methods)
- `src/app/services/server.service.ts`, `supabase-api.service.ts`,
  `sync-events*.ts`, `storm-*.ts`
- storm/dungeons page files for realtime and fort marks
- `tests/`, `package.json` test/supabase entries and bundle budgets
- `.github/workflows/pages.yml` builds `apps/web-next` under the Pages subpath.
