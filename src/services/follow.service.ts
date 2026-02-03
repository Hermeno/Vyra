import firebaseDb from './firebaseDb.service';

// Wrapper around firebaseDb follower helpers to keep the old API names
export async function addFollow(followerId: string, followingId: string) {
  try {
    const res = await firebaseDb.followUser(followerId, followingId);
    if ((res as any).error) throw new Error((res as any).error);
    return true;
  } catch (e) {
    console.warn('addFollow failed', e);
    throw e;
  }
}

export async function removeFollow(followerId: string, followingId: string) {
  try {
    const res = await firebaseDb.unfollowUser(followerId, followingId);
    if ((res as any).error) throw new Error((res as any).error);
    return true;
  } catch (e) {
    console.warn('removeFollow failed', e);
    throw e;
  }
}

export async function getFollowing(userId: string) {
  try {
    const res = await firebaseDb.getFollowing(userId);
    return res || [];
  } catch (e) {
    console.warn('getFollowing failed', e);
    return [];
  }
}

export async function getFollowers(userId: string) {
  try {
    const res = await firebaseDb.getFollowers(userId);
    return res || [];
  } catch (e) {
    console.warn('getFollowers failed', e);
    return [];
  }
}

export default { addFollow, removeFollow, getFollowing, getFollowers };
