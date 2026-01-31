import { signIn, signUp } from './auth.service';

export async function cadastroUsuario({ nome, email, password }: { nome: string; email: string; password: string; }) {
  const res = await signUp(email, password);
  const user = (res && (res as any).user) || (res && (res as any).data && (res as any).data.user) || null;
  return { usuario: user ? { id: user.id, email: user.email, nome: (user.user_metadata && (user.user_metadata.name || user.user_metadata.nome)) || undefined } : null };
}

export async function loginUsuario({ email, password }: { email: string; password: string; }) {
  const res = await signIn(email, password);
  const session = (res && (res as any).session) || (res && (res as any).data && (res as any).data.session) || null;
  const user = (res && (res as any).user) || (res && (res as any).data && (res as any).data.user) || null;
  const token = session && session.access_token ? session.access_token : null;
  const usuario = user ? { id: user.id, email: user.email, nome: (user.user_metadata && (user.user_metadata.name || user.user_metadata.nome)) || undefined } : null;
  return { token, usuario };
}

export async function recuperarSenha(email: string) {
  try {
    const supa = require('../lib/supabase').supabase;
    if (supa && supa.auth && typeof supa.auth.resetPasswordForEmail === 'function') {
      const { error } = await supa.auth.resetPasswordForEmail(email);
      if (error) throw error;
      return { ok: true };
    }
  } catch (e) {
    // ignore
  }
  return { ok: true };
}
