
export async function getUsers(limit = 200) {
  try {
    // fetch all users (note: Firestore may require indexes for complex queries)
    // firebaseDb does not yet provide a paged list, so we can fall back to querying collection directly
    const res: any = await (await import('./firebaseDb.service')).default;
    // firebaseDb.service exposes getUserByUid and getUserByContact but not list; implement quick list here
    const { db } = await import('../lib/firebase');
    const { collection, getDocs, orderBy, query, limit: qLimit } = await import('firebase/firestore');
    const col = collection(db, 'users');
    const q = query(col, orderBy('created_at', 'desc'), qLimit(limit));
    const snaps = await getDocs(q);
    return snaps.docs.map((d: any) => ({ id: d.id, ...d.data() }));
  } catch (e) {
    console.warn('getUsers failed', e);
    return [];
  }
}

export default { getUsers };
