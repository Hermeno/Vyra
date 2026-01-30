import * as SQLite from 'expo-sqlite';

// Open (or create) a database named 'vyra.db'
const db = SQLite.openDatabase('vyra.db');

function executeSql(sql, params = []) {
  return new Promise((resolve, reject) => {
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
  // Create users table (minimal representation)
  await executeSql(
    `CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT,
      name TEXT,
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

async function getChats() {
  const result = await executeSql(`SELECT * FROM chats ORDER BY created_at DESC;`);
  return result.rows._array;
}

async function closeDB() {
  // expo-sqlite doesn't provide explicit close method in JS API
  return true;
}

export { addChat, addMessage, closeDB, db, getChats, getMessages, initDB };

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
