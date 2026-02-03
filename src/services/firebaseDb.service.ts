import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp,
    setDoc,
    where
} from 'firebase/firestore';
import initFirebase, { storage } from '../lib/firebase';

import { endAt, startAt } from 'firebase/firestore';
import { getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage';

// Ensure Firebase is initialized and we have a Firestore instance
let db: any = null;
try {
  const res = initFirebase();
  db = res.db;
} catch (e) {
  console.error('initFirebase failed in firebaseDb.service:', e);
  throw e;
}

// Users collection CRUD
export async function createUserProfile(uid: string, payload: { contact: string; fake_email?: string; name?: string; avatar_url?: string }) {
  try {
    const ref = doc(db, 'users', uid);
    const now = serverTimestamp();
    const data = {
      contact: payload.contact,
      fake_email: payload.fake_email || `${payload.contact}@meuapp.local`,
      name: payload.name || null,
      avatar_url: payload.avatar_url || null,
      created_at: now,
      firebase_uid: uid,
    };
    await setDoc(ref, data);
    const snap = await getDoc(ref);
    return { ok: true, data: snap.exists() ? { id: snap.id, ...snap.data() } : null };
  } catch (err: any) {
    // Very visible error logging for user profile creation failures
    try {
      console.error('🔥🔥🔥 FIRESTORE ERROR [createUserProfile] 🔥🔥🔥');
      console.error('Context: createUserProfile', { uid, payload });
      console.error('Error message:', err?.message || String(err));
      if (err?.stack) console.error('Stack:', err.stack);
    } catch (logErr) {
      console.error('Failed to log createUserProfile error:', String(logErr));
    }

    return { error: err?.message || String(err) };
  }
}

export async function getUserByUid(uid: string) {
  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() };
  } catch (e: any) {
    try {
      console.error('🔥 FIRESTORE ERROR [getUserByUid] 🔥');
      console.error('Context: getUserByUid', { uid });
      console.error('Error message:', e?.message || String(e));
      if (e?.stack) console.error('Stack:', e.stack);
    } catch (logErr) {
      console.error('Failed to log getUserByUid error:', String(logErr));
    }
    return null;
  }
}

export async function getUserByContact(contact: string) {
  try {
    const q = query(collection(db, 'users'), where('contact', '==', contact));
    const res = await getDocs(q);
    const docs = res.docs.map((d) => ({ id: d.id, ...d.data() }));
    return docs[0] || null;
  } catch (e: any) {
    try {
      console.error('🔥 FIRESTORE ERROR [getUserByContact] 🔥');
      console.error('Context: getUserByContact', { contact });
      console.error('Error message:', e?.message || String(e));
      if (e?.stack) console.error('Stack:', e.stack);
    } catch (logErr) {
      console.error('Failed to log getUserByContact error:', String(logErr));
    }
    return null;
  }
}

// Followers: stored in collection 'followers' with id `${follower}_${following}` for easy upsert/delete
export async function followUser(followerId: string, followingId: string) {
  try {
    const id = `${followerId}_${followingId}`;
    const ref = doc(db, 'followers', id);
    await setDoc(ref, { follower_id: followerId, following_id: followingId, followed_at: serverTimestamp() });
    return { ok: true };
  } catch (e: any) {
    return { error: e?.message || String(e) };
  }
}

export async function unfollowUser(followerId: string, followingId: string) {
  try {
    const id = `${followerId}_${followingId}`;
    const ref = doc(db, 'followers', id);
    await deleteDoc(ref);
    return { ok: true };
  } catch (e: any) {
    return { error: e?.message || String(e) };
  }
}

export async function getFollowing(userId: string) {
  try {
    const q = query(collection(db, 'followers'), where('follower_id', '==', userId));
    const res = await getDocs(q);
    return res.docs.map((d) => d.data().following_id);
  } catch (e) {
    return [];
  }
}

export async function getFollowers(userId: string) {
  try {
    const q = query(collection(db, 'followers'), where('following_id', '==', userId));
    const res = await getDocs(q);
    return res.docs.map((d) => d.data().follower_id);
  } catch (e) {
    return [];
  }
}

// Find existing chat between two users (either user1->user2 or user2->user1)
export async function getChatBetween(user1: string, user2: string) {
  try {
    const q1 = query(collection(db, 'chats'), where('user1_id', '==', user1), where('user2_id', '==', user2));
    const res1 = await getDocs(q1);
    if (res1.docs.length > 0) return { id: res1.docs[0].id, ...res1.docs[0].data() };

    const q2 = query(collection(db, 'chats'), where('user1_id', '==', user2), where('user2_id', '==', user1));
    const res2 = await getDocs(q2);
    if (res2.docs.length > 0) return { id: res2.docs[0].id, ...res2.docs[0].data() };

    return null;
  } catch (e: any) {
    console.error('getChatBetween failed', e?.message || String(e));
    return null;
  }
}

// Real-time listener for messages in a chat. Returns unsubscribe function.
export function listenMessages(chatId: string, onUpdate: (msgs: any[]) => void) {
  try {
    const msgsCol = collection(db, 'chats', chatId, 'messages');
    const q = query(msgsCol, orderBy('sent_at', 'asc'));
    const unsub = onSnapshot(q, (snap) => {
      const out = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      onUpdate(out);
    }, (err) => {
      console.error('listenMessages onSnapshot error', err);
    });
    return unsub;
  } catch (e: any) {
    console.error('listenMessages failed', e?.message || String(e));
    return () => {};
  }
}

// Chats & Messages
export async function createChat(user1: string, user2: string) {
  try {
    const col = collection(db, 'chats');
    const docRef = await addDoc(col, { user1_id: user1, user2_id: user2, created_at: serverTimestamp() });
    return { ok: true, id: docRef.id };
  } catch (e: any) {
    return { error: e?.message || String(e) };
  }
}

export async function sendMessage(chatId: string, senderId: string, content: string) {
  try {
    const msgs = collection(db, 'chats', chatId, 'messages');
    const docRef = await addDoc(msgs, { sender_id: senderId, content, sent_at: serverTimestamp() });
    return { ok: true, id: docRef.id };
  } catch (e: any) {
    return { error: e?.message || String(e) };
  }
}

export async function getMessages(chatId: string) {
  try {
    const msgs = collection(db, 'chats', chatId, 'messages');
    const q = query(msgs, orderBy('sent_at', 'asc'));
    const res = await getDocs(q);
    return res.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (e) {
    return [];
  }
}

// Returns an array of chat documents where the user is participant (user1_id or user2_id)
export async function getChatsForUser(userId: string) {
  try {
    const col = collection(db, 'chats');
    const q1 = query(col, where('user1_id', '==', userId));
    const q2 = query(col, where('user2_id', '==', userId));
    const [r1, r2] = await Promise.all([getDocs(q1), getDocs(q2)]);
    const docs = [...r1.docs, ...r2.docs].map((d) => ({ id: d.id, ...d.data() }));
    // remove duplicates just in case
    const map: Record<string, any> = {};
    for (const d of docs) map[d.id] = d;
    return Object.values(map);
  } catch (e: any) {
    console.error('getChatsForUser failed', e?.message || String(e));
    return [];
  }
}

// Get the last message for a chat (returns null if none)
export async function getLastMessageForChat(chatId: string) {
  try {
    const msgs = collection(db, 'chats', chatId, 'messages');
    const q = query(msgs, orderBy('sent_at', 'desc'));
    const res = await getDocs(q);
    if (!res.docs || res.docs.length === 0) return null;
    const d = res.docs[0];
    return { id: d.id, ...d.data() };
  } catch (e: any) {
    console.error('getLastMessageForChat failed', e?.message || String(e));
    return null;
  }
}

// Get chat document by id
export async function getChatById(chatId: string) {
  try {
    const ref = doc(db, 'chats', chatId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() };
  } catch (e: any) {
    console.error('getChatById failed', e?.message || String(e));
    return null;
  }
}

// Update user profile fields (merge)
export async function updateUserProfile(uid: string, payload: Record<string, any>) {
  try {
    const ref = doc(db, 'users', uid);
    await setDoc(ref, payload, { merge: true } as any);
    const snap = await getDoc(ref);
    return { ok: true, data: snap.exists() ? { id: snap.id, ...snap.data() } : null };
  } catch (e: any) {
    console.error('updateUserProfile failed', e?.message || String(e));
    return { error: e?.message || String(e) };
  }
}

// Upload avatar image to Firebase Storage and persist URL to user doc
export async function uploadAvatar(uid: string, localUri: string) {
  try {
    if (!localUri) return { error: 'No file uri' };
    // Ensure storage is available
    const st = storage;
    if (!st) {
      console.error('Firebase storage not initialized');
      return { error: 'Storage not initialized' };
    }

    console.log('[uploadAvatar] uri:', localUri);

    // fetch the file and attempt to convert to blob
    const resp = await fetch(localUri);
    if (!resp || !resp.ok) {
      console.error('[uploadAvatar] fetch failed', resp && (resp.status || resp.statusText));
      return { error: 'Failed to fetch file for upload' };
    }

    let blob: any = null;
    try {
      blob = await resp.blob();
    } catch (bErr) {
      console.warn('[uploadAvatar] resp.blob() failed, will attempt arrayBuffer fallback', bErr);
      blob = null;
    }

    const path = `avatars/${uid}/${Date.now()}.jpg`;
    const sRef = storageRef(st, path);

    // If we have a usable blob with size, upload it with content type metadata
    if (blob && typeof blob.size === 'number' && blob.size > 0) {
      console.log('[uploadAvatar] blob size:', blob.size, 'type:', blob.type);
      const metadata = { contentType: blob.type || 'image/jpeg' } as any;
      await uploadBytes(sRef, blob as any, metadata);
    } else {
      // Fallback: use arrayBuffer -> Uint8Array upload
      try {
        const arrayBuffer = await resp.arrayBuffer();
        const uint8 = new Uint8Array(arrayBuffer);
        console.log('[uploadAvatar] fallback upload using arrayBuffer, length:', uint8.length);
        const metadata = { contentType: 'image/jpeg' } as any;
        await uploadBytes(sRef, uint8, metadata);
      } catch (fbErr: any) {
        console.error('[uploadAvatar] fallback arrayBuffer upload failed', fbErr);
        return { error: fbErr?.message || String(fbErr) };
      }
    }

    const url = await getDownloadURL(sRef);

    // save to user doc
    await setDoc(doc(db, 'users', uid), { avatar_url: url }, { merge: true } as any);
    return { ok: true, url };
  } catch (e: any) {
    // Log full error object for better diagnostics (some Firebase errors are nested)
    try {
      console.error('uploadAvatar failed', { message: e?.message, code: e?.code, error: e });
    } catch (logErr) {
      console.error('uploadAvatar failed (logging error):', String(logErr));
    }
    return { error: e?.message || String(e) };
  }
}

// Count user's posts (if you store them under 'posts' collection with author_id)
export async function getUserPostsCount(uid: string) {
  try {
    const col = collection(db, 'posts');
    const q = query(col, where('author_id', '==', uid));
    const snaps = await getDocs(q);
    return snaps.docs.length;
  } catch (e) {
    return 0;
  }
}

// Search users by contact (exact) or by name prefix (case-insensitive)
export async function searchUsers(term: string) {
  try {
    const cleaned = (term || '').trim();
    if (!cleaned) return [];

    // If it looks like a phone (digits and optional leading +), try exact contact match first
    const digitsOnly = cleaned.replace(/[^0-9+]/g, '');
    const results: any[] = [];
    if (/^[+0-9]{4,}$/.test(digitsOnly)) {
      try {
        const byContact = await getUserByContact(digitsOnly);
        if (byContact) results.push(byContact);
      } catch (e) {
        // ignore
      }
    }

    // Name prefix search (case-insensitive) using startAt/endAt on 'name'
    try {
      const q = query(collection(db, 'users'), orderBy('name'), startAt(cleaned), endAt(cleaned + '\uf8ff'));
      const snaps = await getDocs(q);
      for (const d of snaps.docs) {
        const obj = { id: d.id, ...d.data() };
        // avoid duplicates
        if (!results.find((r) => r.id === obj.id)) results.push(obj as any);
      }
    } catch (e) {
      // fallback: try ordering by created_at and filter client-side
      try {
        const col = collection(db, 'users');
        const q2 = query(col, orderBy('created_at', 'desc'));
        const snaps2 = await getDocs(q2);
        for (const d of snaps2.docs) {
          const data = { id: d.id, ...d.data() } as any;
          const name = (data.name || '').toString().toLowerCase();
          if (name.includes(cleaned.toLowerCase()) && !results.find((r) => r.id === data.id)) results.push(data);
        }
      } catch (e2) {
        // ignore
      }
    }

    return results;
  } catch (err: any) {
    console.error('🔥 FIRESTORE ERROR [searchUsers]', err?.message || String(err));
    return [];
  }
}

export default {
  createUserProfile,
  getUserByUid,
  getUserByContact,
  followUser,
  unfollowUser,
  getFollowing,
  getFollowers,
  getChatBetween,
  listenMessages,
  createChat,
  sendMessage,
  getMessages,
  searchUsers,
  updateUserProfile,
  uploadAvatar,
  getUserPostsCount,
  getChatsForUser,
  getLastMessageForChat,
  getChatById,
};
