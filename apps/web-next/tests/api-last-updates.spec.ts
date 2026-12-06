import '@angular/compiler';
import { Injector, runInInjectionContext } from '@angular/core';
import { describe, expect, it, vi } from 'vitest';
import { ApiRestService } from '../src/app/services/api-rest.service';
import { PageTemplateService } from '../src/app/services/page-template.service';
import { ServerService } from '../src/app/services/server.service';
import { SupabaseApiService } from '../src/app/services/supabase-api.service';
import { ToastService } from '../src/app/services/toast.service';

describe('ApiRestService last updates', () => {
  it('reads the shell last-updates signal from Supabase, never from the old backend', async () => {
    const lastUpdates = {
      duration: '0ms',
      pagination: { current_page: 1, current_items_count: 0, total_pages: 1, total_items_count: 0 },
      last_updates: [],
    };
    const supabase = { lastUpdates: vi.fn().mockResolvedValue(lastUpdates) };
    const injector = Injector.create({
      providers: [
        { provide: PageTemplateService, useValue: { current: () => '/' } },
        { provide: ServerService, useValue: { currentServer: { name: 'HIS1' } } },
        { provide: ToastService, useValue: { add: vi.fn() } },
        { provide: SupabaseApiService, useValue: supabase },
      ],
    });

    const service = runInInjectionContext(injector, () => new ApiRestService());
    const response = await service.getLastUpdates();

    expect(response.success).toBe(true);
    expect(supabase.lastUpdates).toHaveBeenCalledTimes(1);
  });
});
