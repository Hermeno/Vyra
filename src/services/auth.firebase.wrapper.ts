import * as SecureStore from 'expo-secure-store';
import * as firebaseAuth from './firebaseAuth.service';
import * as firebaseDb from './firebaseDb.service';

export async function cadastroUsuario({ display_name, phone, password }: { display_name: string; phone: string; password: string; }) {
  // create firebase user
  const res = await firebaseAuth.signUpWithContact(phone, password);
  if ((res as any).error) {
    return { usuario: null, error: (res as any).error };
  }
  const user = (res as any).user;
  try {
    // create Firestore user doc under users/{uid}
    const createRes = await firebaseDb.createUserProfile(user.uid, { contact: phone, fake_email: user.email, name: display_name });
    if ((createRes as any).error) {
      // still return firebase user but warn
      try { await SecureStore.setItemAsync('local_user_id', user.uid); } catch (_) {}
      return { usuario: { id: user.uid, phone, nome: display_name }, warning: (createRes as any).error };
    }
    try { await SecureStore.setItemAsync('local_user_id', user.uid); } catch (_) {}
    return { usuario: { id: user.uid, phone, nome: display_name } };
  } catch (e: any) {
    return { usuario: null, error: e?.message || String(e) };
  }
}

export async function loginUsuario({ phone, password }: { phone: string; password: string; }) {
  const res = await firebaseAuth.signInWithContact(phone, password);
  if ((res as any).error) {
    return { token: null, usuario: null, error: (res as any).error };
  }
  const user = (res as any).user;
  try {
    // fetch profile by uid, if exists
    const profile = await firebaseDb.getUserByUid(user.uid);
    if (profile) {
      try { await SecureStore.setItemAsync('local_user_id', profile.id); } catch (_) {}
      return { token: null, usuario: { id: profile.id, phone: profile.contact, nome: profile.name } };
    }
    // fallback: store uid and return minimal usuario
    try { await SecureStore.setItemAsync('local_user_id', user.uid); } catch (_) {}
    return { token: null, usuario: { id: user.uid, phone, nome: undefined } };
  } catch (e: any) {
    return { token: null, usuario: null, error: e?.message || String(e) };
  }
}

export async function recuperarSenha(email: string) {
  // Firebase email-based reset could be used; omitted for now.
  return { ok: true };
}

export default { cadastroUsuario, loginUsuario };
