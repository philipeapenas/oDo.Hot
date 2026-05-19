import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    // Return a mock client that won't crash during build
    return {
      from: () => ({
        select: () => ({ order: () => ({ eq: () => ({ data: [], error: null }), data: [], error: null }), data: [], error: null }),
        insert: () => ({ data: null, error: null }),
        update: () => ({ eq: () => ({ data: null, error: null }) }),
        delete: () => ({ eq: () => ({ data: null, error: null }) }),
        upsert: () => ({ data: null, error: null }),
      }),
      auth: {
        getUser: () => ({ data: { user: null } }),
        signInWithPassword: () => ({ error: { message: 'Supabase nao configurado' } }),
      },
    };
  }

  return createBrowserClient(url, key);
}
