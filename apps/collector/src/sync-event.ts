import type { SupabaseClient } from '@supabase/supabase-js';
import { supabase } from './db';

type SyncEventsWriter = Pick<SupabaseClient, 'from'>;

export async function publishSyncEvent(
  key: 'storm' | 'dungeons',
  client: SyncEventsWriter = supabase,
): Promise<boolean> {
  const { error } = await client.from('sync_events').upsert(
    { key, updated_at: new Date().toISOString() },
    { onConflict: 'key' },
  );
  if (error) {
    console.error(`Unable to publish ${key} sync event:`, error.message);
    return false;
  }
  return true;
}
