import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://zmyqmfmjhnatdtsdegye.supabase.co';
export const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpteXFtZm1qaG5hdGR0c2RlZ3llIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0OTUyMzMsImV4cCI6MjExMjA3MTIzM30.idcqcRrdD8n-JKNZyz-oxVAkroL3Odi2SUrJedFFHng';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  global: {
    fetch: async (input: RequestInfo | URL, init?: RequestInit) => {
      try {
        return await fetch(input, init);
      } catch (err) {
        const detail = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
        console.error(
          `[Supabase bağlantı hatası] ${new Date().toISOString()} url=${String(input)} sebep=${detail}`,
          err,
        );
        throw err;
      }
    },
  },
});
