import type { SupabaseClient } from '@supabase/supabase-js';

const url = (import.meta.env.VITE_SUPABASE_URL ?? '').toString().trim();
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').toString().trim();

export const isSupabaseConfigured = !!url && !!anonKey;

export const ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL ?? 'admin@cup.local').toString().trim();

let clientPromise: Promise<SupabaseClient> | null = null;

/**
 * 懒加载 Supabase SDK：没配置云端数据源时不会打进首屏加载链路，
 * 群友打开页面更快。
 */
export function getClient(): Promise<SupabaseClient> {
  if (!isSupabaseConfigured) return Promise.reject(new Error('未配置 Supabase'));
  if (!clientPromise) {
    clientPromise = import('@supabase/supabase-js').then((mod) => mod.createClient(url, anonKey));
  }
  return clientPromise;
}
