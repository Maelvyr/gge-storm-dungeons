import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vitest/config';

const alias = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@ggetracker-components': alias('./src/app/components'),
      '@ggetracker-interfaces': alias('./src/app/interfaces'),
      '@ggetracker-modules': alias('./src/app/modules'),
      '@ggetracker-pages': alias('./src/app/components/pages'),
      '@ggetracker-pipes': alias('./src/app/pipes'),
      '@ggetracker-resolvers': alias('./src/app/resolvers'),
      '@ggetracker-services': alias('./src/app/services'),
      environments: alias('./src/environments'),
    },
  },
  test: {
    environment: 'node',
  },
});
