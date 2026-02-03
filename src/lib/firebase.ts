// Minimal Firebase initializer for Expo app
import { getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Put your Firebase web config here (or load from env/Constants.extra)
const firebaseConfig = {
  apiKey: 'AIzaSyBKu5F2JpxcVySC6m1zW1xyx-Ebx8S2Kao',
  authDomain: 'vyra-e8cb4.firebaseapp.com',
  projectId: 'vyra-e8cb4',
  storageBucket: 'vyra-e8cb4.appspot.com',
  messagingSenderId: '296277454325',
  appId: '1:296277454325:web:ec0d11f3093d59470004bc',
};

// exported bindings (may be null until initFirebase is called)
export let auth: any = null;
export let db: any = null;
export let storage: any = null;

// Minimal init function (default export). Call before using auth/db from native modules.
export default function initFirebase() {
  if (!firebaseConfig || !firebaseConfig.apiKey) {
    throw new Error('Firebase configuration missing. Set the firebaseConfig in src/lib/firebase.ts or provide env values.');
  }
  if (!getApps().length) {
    initializeApp(firebaseConfig as any);
  }
  // create instances and export via bindings
  auth = auth || getAuth();
  db = db || getFirestore();
  storage = storage || getStorage();
  return { auth, db };
}

