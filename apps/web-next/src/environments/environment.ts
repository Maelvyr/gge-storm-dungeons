/**
 * environment.ts
 * This file contains environment variables for the development environment.
 * It is used during the build process when the `--configuration=development` flag is provided.
 * For production builds, `environment.production.ts` is used instead.
 */
const useLocalI18n = false;

export const environment = {
  production: false,
  apiUrl: '',
  supabaseUrl: 'https://nadunymqjnzjfyytvfro.supabase.co',
  supabaseAnonKey: 'sb_publishable_o2-Nc6dBJp7QpD2wLwtGZg_46zAOHEP',
  chronicleApiUrl: 'http://localhost:3000/api/v1/',
  chronicleEnabled: true,
  i18nBaseUrl: useLocalI18n ? '/i18n-local/' : 'https://ggetracker.github.io/i18n/',
};

console.log('Using development environment');
