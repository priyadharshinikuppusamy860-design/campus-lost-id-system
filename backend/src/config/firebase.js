const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');

let db;
let auth;
let isMockDB = false;

// In-Memory Mock DB for local testing without Firebase Admin credentials
class MockFirestore {
  constructor() {
    this.collections = {
      users: new Map(),
      lostReports: new Map(),
      foundReports: new Map(),
      matches: new Map()
    };
  }

  collection(name) {
    if (!this.collections[name]) {
      this.collections[name] = new Map();
    }
    const store = this.collections[name];

    return {
      doc: (id) => {
        const docId = id || 'doc_' + Math.random().toString(36).substring(2, 9);
        return {
          id: docId,
          set: async (data) => {
            store.set(docId, { id: docId, ...data, updatedAt: new Date().toISOString() });
            return { id: docId };
          },
          update: async (data) => {
            const existing = store.get(docId) || { id: docId };
            store.set(docId, { ...existing, ...data, updatedAt: new Date().toISOString() });
            return { id: docId };
          },
          get: async () => {
            const data = store.get(docId);
            return {
              exists: !!data,
              id: docId,
              data: () => data
            };
          },
          delete: async () => {
            store.delete(docId);
            return true;
          }
        };
      },
      add: async (data) => {
        const docId = 'doc_' + Math.random().toString(36).substring(2, 11);
        const record = { id: docId, ...data, createdAt: data.createdAt || new Date().toISOString() };
        store.set(docId, record);
        return { id: docId, get: async () => ({ exists: true, id: docId, data: () => record }) };
      },
      get: async () => {
        const docs = Array.from(store.values()).map(data => ({
          id: data.id,
          data: () => data
        }));
        return {
          empty: docs.length === 0,
          size: docs.length,
          docs,
          forEach: (cb) => docs.forEach(cb)
        };
      },
      where: function(field, op, val) {
        // Simple query filter
        const docs = Array.from(store.values())
          .filter(item => {
            if (op === '==') return item[field] === val;
            if (op === '!=') return item[field] !== val;
            if (op === 'in') return Array.isArray(val) && val.includes(item[field]);
            return true;
          })
          .map(data => ({ id: data.id, data: () => data }));
        
        return {
          get: async () => ({
            empty: docs.length === 0,
            size: docs.length,
            docs,
            forEach: (cb) => docs.forEach(cb)
          })
        };
      }
    };
  }
}

try {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      storageBucket: process.env.GCS_BUCKET_NAME
    });
    db = admin.firestore();
    auth = admin.auth();
    console.log('Firebase Admin initialized with service account key.');
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS && fs.existsSync(process.env.GOOGLE_APPLICATION_CREDENTIALS)) {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
      storageBucket: process.env.GCS_BUCKET_NAME
    });
    db = admin.firestore();
    auth = admin.auth();
    console.log('Firebase Admin initialized with Google Application Credentials.');
  } else {
    console.log('No Firebase credentials found. Using local in-memory Mock Firestore for development.');
    isMockDB = true;
    db = new MockFirestore();
    auth = {
      verifyIdToken: async (token) => {
        // Fallback auth token validation
        return { uid: 'mock_uid_123', email: 'student@campus.edu', role: 'student' };
      }
    };
  }
} catch (err) {
  console.warn('Firebase initialization warning:', err.message);
  console.log('Falling back to local Mock Firestore.');
  isMockDB = true;
  db = new MockFirestore();
}

module.exports = { db, auth, admin, isMockDB };
