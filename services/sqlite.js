import * as SQLite from 'expo-sqlite';

// Database handle will be initialized in initDB to avoid calling
// SQLite.openDatabase at module import time (which can crash on web or
// when native module isn't available).
let db = null;

function executeSql(sql, params = []) {
  return new Promise((resolve, reject) => {
    if (!db || typeof db.transaction !== 'function') {
      reject(new Error('Local SQLite database is not initialized. Call initDB() on a native device/simulator.'));
      return;
    }

    db.transaction(
      (tx) => {
        tx.executeSql(
          sql,
          params,
          (_, result) => resolve(result),
          (_, error) => {
            reject(error);
            return false;
          }
        );
      },
      (txError) => reject(txError)
    );
  });
}

async function initDB() {
  // initialize DB handle
  if (!(SQLite && typeof SQLite.openDatabase === 'function')) {
    // expo-sqlite not available (likely running on web). Return false to let caller decide.
    // Do NOT throw here to avoid crashing the app during bundling/web runtime.
    return false;
  }

  try {
    db = SQLite.openDatabase('vyra.db');
  } catch (e) {
    // If opening fails, return false instead of throwing to avoid fatal errors at startup.
    // Caller can log or handle this condition.
    // eslint-disable-next-line no-console
    console.error('expo-sqlite failed to open database:', e);
    return false;
  }

  // Create users table (minimal representation)
  await executeSql(
    `CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT,
      name TEXT,
      password TEXT,
      avatar TEXT,
      tipo TEXT,
      created_at INTEGER
    );`
  );

  // Create chats table
  await executeSql(
    `CREATE TABLE IF NOT EXISTS chats (
      id TEXT PRIMARY KEY,
      title TEXT,
      created_at INTEGER
    );`
  );

  // Create messages table
  await executeSql(
    `CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      chat_id TEXT,
      sender_id TEXT,
      content TEXT,
      timestamp INTEGER,
      status TEXT
    );`
  );

  // Index to speed message lookups per chat
  await executeSql(`CREATE INDEX IF NOT EXISTS idx_messages_chat_id ON messages (chat_id);`);

  return true;
}

async function addMessage({ id, chat_id, sender_id, content, timestamp = Date.now(), status = 'sent' }) {
  const sql = `INSERT OR REPLACE INTO messages (id, chat_id, sender_id, content, timestamp, status) VALUES (?, ?, ?, ?, ?, ?);`;
  await executeSql(sql, [id, chat_id, sender_id, content, timestamp, status]);
}

async function getMessages(chatId, { limit = 100, beforeTimestamp } = {}) {
  let sql = `SELECT * FROM messages WHERE chat_id = ?`;
  const params = [chatId];
  if (beforeTimestamp) {
    sql += ` AND timestamp < ?`;
    params.push(beforeTimestamp);
  }
  sql += ` ORDER BY timestamp DESC LIMIT ?`;
  params.push(limit);

  const result = await executeSql(sql, params);
  // expo-sqlite returns rows object with _array property
  return result.rows._array.reverse(); // return oldest -> newest
}

async function addChat({ id, title, created_at = Date.now() }) {
  const sql = `INSERT OR REPLACE INTO chats (id, title, created_at) VALUES (?, ?, ?);`;
  await executeSql(sql, [id, title, created_at]);
}

async function addUser({ id, email, name, password = null, avatar = null, tipo = null, created_at = Date.now() }) {
  const sql = `INSERT OR REPLACE INTO users (id, email, name, password, avatar, tipo, created_at) VALUES (?, ?, ?, ?, ?, ?, ?);`;
  await executeSql(sql, [id, email, name, password, avatar, tipo, created_at]);
}

async function getUserByEmail(email) {
  const result = await executeSql(`SELECT * FROM users WHERE email = ? LIMIT 1;`, [email]);
  return (result.rows && result.rows._array && result.rows._array[0]) || null;
}

async function getUserById(id) {
  const result = await executeSql(`SELECT * FROM users WHERE id = ? LIMIT 1;`, [id]);
  return (result.rows && result.rows._array && result.rows._array[0]) || null;
}

async function getChats() {
  const result = await executeSql(`SELECT * FROM chats ORDER BY created_at DESC;`);
  return result.rows._array;
}

async function closeDB() {
  // expo-sqlite doesn't provide explicit close method in JS API
  return true;
}

export { addChat, addMessage, addUser, closeDB, db, getChats, getMessages, getUserByEmail, getUserById, initDB };

/*
Usage examples:

import { initDB, addMessage, getMessages } from '../services/sqlite';

// initialize once on app start:
await initDB();

// add a message:
await addMessage({ id: 'msg-1', chat_id: 'chat-1', sender_id: 'user-1', content: 'Hello' });

// fetch messages for a chat:
const messages = await getMessages('chat-1');
*/
