import * as SecureStore from 'expo-secure-store';
import {
    createUserWithEmailAndPassword,
    signOut as fbSignOut,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    type User as FirebaseUser,
    type Unsubscribe
} from 'firebase/auth';
import initFirebase from '../lib/firebase';
import { generateFakeEmail } from '../lib/generateFakeEmail';

// Ensure Firebase is initialized before using auth. Call initFirebase() eagerly
let auth: any = null;
try {
  const res = initFirebase();
  auth = res.auth;
} catch (e) {
  // If initialization fails, rethrow a clearer error
  console.error('initFirebase failed in firebaseAuth.service:', e);
  throw e;
}

export async function signUpWithContact(contact: string, password: string) {
  const email = generateFakeEmail(contact);
  try {
    const res = await createUserWithEmailAndPassword(auth, email, password);
    return { user: res.user };
  } catch (err: any) {
    // Very visible error logging for signup failures
    try {
      console.error('🔥🔥🔥 FIREBASE AUTH ERROR [SIGNUP] 🔥🔥🔥');
      console.error('Context: signUpWithContact', { contact, email });
      console.error('Error code:', err?.code);
      console.error('Error message:', err?.message || String(err));
      // shallow dump of the error object (captures non-enumerable props on some runtimes)
      try {
        const shallow: any = {};
        Object.getOwnPropertyNames(err || {}).forEach((k) => { shallow[k] = (err as any)[k]; });
        console.error('Full error (shallow):', shallow);
      } catch (shallowErr) {
        console.error('Could not serialize full error object:', String(shallowErr));
      }
      if (err?.stack) console.error('Stack:', err.stack);
    } catch (logErr) {
      // ensure logging never throws
      console.error('Failed to log signup error:', String(logErr));
    }

    return { error: err?.message || String(err) };
  }
}

export async function signInWithContact(contact: string, password: string) {
  const email = generateFakeEmail(contact);
  try {
    const res = await signInWithEmailAndPassword(auth, email, password);
    return { user: res.user };
  } catch (err: any) {
    // Very visible error logging for login failures
    try {
      console.error('🔥🔥🔥 FIREBASE AUTH ERROR [LOGIN] 🔥🔥🔥');
      console.error('Context: signInWithContact', { contact, email });
      console.error('Error code:', err?.code);
      console.error('Error message:', err?.message || String(err));
      try {
        const shallow: any = {};
        Object.getOwnPropertyNames(err || {}).forEach((k) => { shallow[k] = (err as any)[k]; });
        console.error('Full error (shallow):', shallow);
      } catch (shallowErr) {
        console.error('Could not serialize full error object:', String(shallowErr));
      }
      if (err?.stack) console.error('Stack:', err.stack);
    } catch (logErr) {
      console.error('Failed to log login error:', String(logErr));
    }

    return { error: err?.message || String(err) };
  }
}

export async function signOut() {
  try {
    await fbSignOut(auth);
    try { await SecureStore.deleteItemAsync('local_user_id'); } catch (_) {}
    return { ok: true };
  } catch (err: any) {
    try {
      console.error('🔥🔥🔥 FIREBASE AUTH ERROR [SIGNOUT] 🔥🔥🔥');
      console.error('Context: signOut');
      console.error('Error message:', err?.message || String(err));
      if (err?.stack) console.error('Stack:', err.stack);
    } catch (logErr) {
      console.error('Failed to log signOut error:', String(logErr));
    }

    return { error: err?.message || String(err) };
  }
}

export function onAuthStateChangedListener(cb: (u: FirebaseUser | null) => void): Unsubscribe {
  return onAuthStateChanged(auth, cb);
}

export default {
  signUpWithContact,
  signInWithContact,
  signOut,
  onAuthStateChangedListener,
};
