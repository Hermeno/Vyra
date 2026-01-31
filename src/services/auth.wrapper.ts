import { getSupabase, getSupabaseConfig } from '../lib/supabase';
import { signIn, signUp } from './auth.service';

function slugifyUsername(name: string) {
  return name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 30);
}

async function ensureUniqueUsername(base: string) {
  const supabase = getSupabase();
  let candidate = base;
  for (let i = 0; i < 6; i++) {
    const { data, error } = await supabase.from('profiles').select('id').eq('username', candidate).limit(1);
    if (error) {
      // if query fails, give up and return base
      return candidate;
    }
    if (!data || data.length === 0) return candidate;
    candidate = `${base}-${Math.floor(Math.random() * 9000) + 1000}`;
  }
  return candidate;
}

export async function cadastroUsuario({ nome, email, password }: { nome: string; email: string; password: string; }) {
  try {
    // Diagnostic: ensure SUPABASE_URL is set and reachable before signing up
    const cfg = getSupabaseConfig();
  if (!cfg.url) throw new Error('Supabase URL not configured (EXPO_PUBLIC_SUPABASE_URL).');
  if (!cfg.hasAnonKey) throw new Error('Supabase anon key not configured (EXPO_PUBLIC_SUPABASE_ANON_KEY).');

    const probe = async (url: string, timeout = 4000) => {
      try {
        const controller = new AbortController();
        const id = setTimeout(() => controller.abort(), timeout);
        // Try a simple GET to the root host; success means DNS/connectivity OK
        await fetch(url, { method: 'GET', signal: controller.signal });
        clearTimeout(id);
        return true;
      } catch (err) {
        return false;
      }
    };

    const reachable = await probe(cfg.url);
    if (!reachable) throw new Error('Network request failed. Cannot reach Supabase URL: ' + cfg.url);

    const res = await signUp(email, password);
    const user = (res && (res as any).user) || (res && (res as any).data && (res as any).data.user) || null;

    if (!user) return { usuario: null };

    // Try to create a profile row for the new auth user. This requires a
    // policies allowance for insert (or using a server/service role key).
    try {
      const supabase = getSupabase();
      const base = slugifyUsername(nome || (email || '').split('@')[0] || 'user');
      const username = await ensureUniqueUsername(base);
      const { data: pData, error: pErr } = await supabase
        .from('profiles')
        .insert({ id: user.id, name: nome || '', username, avatar_url: null })
        .select()
        .single();

      if (pErr) {
        // If insert failed due to RLS/permissions, surface a helpful message
        const msg = pErr?.message || String(pErr);
        console.warn('profile insert failed', pErr);
        return { usuario: { id: user.id, email: user.email, nome }, warning: 'Profile creation failed: ' + msg };
      }

      return { usuario: { id: user.id, email: user.email, nome: pData?.name || nome, username: pData?.username } };
    } catch (profileErr: any) {
      console.warn('Could not create profile row', profileErr);
      return { usuario: { id: user.id, email: user.email, nome } };
    }
  } catch (e: any) {
    throw new Error(e?.message || 'Erro ao cadastrar. Verifique a conexão e as credenciais.');
  }
}

export async function loginUsuario({ email, password }: { email: string; password: string; }) {
  try {
    const res = await signIn(email, password);
    const session = (res && (res as any).session) || (res && (res as any).data && (res as any).data.session) || null;
    const user = (res && (res as any).user) || (res && (res as any).data && (res as any).data.user) || null;
    const token = session && session.access_token ? session.access_token : null;
    const usuario = user ? { id: user.id, email: user.email, nome: (user.user_metadata && (user.user_metadata.name || user.user_metadata.nome)) || undefined } : null;
    return { token, usuario };
  } catch (e: any) {
    throw new Error(e?.message || 'Erro ao efetuar login.');
  }
}

export async function recuperarSenha(email: string) {
  try {
    const supabase = getSupabase();
    if (supabase && supabase.auth && typeof supabase.auth.resetPasswordForEmail === 'function') {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) throw error;
      return { ok: true };
    }
  } catch (e) {
    // ignore
  }
  return { ok: true };
}
