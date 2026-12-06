import { Injectable, inject } from '@angular/core';
import { RealtimeChannel } from '@supabase/supabase-js';
import { Subject } from 'rxjs';
import { SupabaseApiService } from './supabase-api.service';
import { isSyncEventKey, SyncEventKey } from './sync-events';

@Injectable({ providedIn: 'root' })
export class SyncEventsService {
  private readonly events = new Subject<SyncEventKey>();
  public readonly events$ = this.events.asObservable();
  private readonly channel: RealtimeChannel;

  constructor() {
    const client = inject(SupabaseApiService).realtimeClient;
    this.channel = client
      .channel('gge-sync-events')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'sync_events' },
        (payload) => {
          const key = (payload.new as { key?: unknown } | null)?.key;
          if (isSyncEventKey(key)) this.events.next(key);
        },
      )
      .subscribe();
  }
}
