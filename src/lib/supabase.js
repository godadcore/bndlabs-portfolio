/**
 * Optional Supabase client. Returns null when env is missing so the app
 * keeps using localStorage-backed wall / reactions without crashing.
 */
let clientPromise;

export function hasSupabaseEnv() {
  return Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);
}

export async function getSupabase() {
  if (!hasSupabaseEnv()) return null;
  if (!clientPromise) {
    clientPromise = import("@supabase/supabase-js")
      .then(({ createClient }) => createClient(
        import.meta.env.VITE_SUPABASE_URL,
        import.meta.env.VITE_SUPABASE_ANON_KEY,
        { auth: { persistSession: false, autoRefreshToken: false } },
      ))
      .catch(() => null);
  }
  return clientPromise;
}
