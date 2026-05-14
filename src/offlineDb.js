import { openDB } from 'idb';

const DB_NAME = 'ub-notes-offline';
const DB_VERSION = 1;
const STORE_NAME = 'notes';

let dbPromise = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('userId', 'userId', { unique: false });
          store.createIndex('syncStatus', 'syncStatus', { unique: false });
        }
      },
    });
  }
  return dbPromise;
}

// Generate a temporary local ID for offline-created notes
export function generateLocalId() {
  return `local_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Get all notes for a user from IndexedDB
 */
export async function getAllNotes(userId) {
  const db = await getDb();
  const allNotes = await db.getAllFromIndex(STORE_NAME, 'userId', userId);
  // Filter out soft-deleted notes
  return allNotes.filter((n) => n.syncStatus !== 'pending_delete');
}

/**
 * Get a single note by ID
 */
export async function getNote(id) {
  const db = await getDb();
  return db.get(STORE_NAME, id);
}

/**
 * Add a note to IndexedDB
 * @param {object} note - Must include id, userId, syncStatus
 */
export async function addNote(note) {
  const db = await getDb();
  await db.put(STORE_NAME, note);
  return note;
}

/**
 * Update a note in IndexedDB
 */
export async function updateNote(id, updates) {
  const db = await getDb();
  const existing = await db.get(STORE_NAME, id);
  if (!existing) return null;

  const updated = { ...existing, ...updates };
  await db.put(STORE_NAME, updated);
  return updated;
}

/**
 * Mark a note for deletion (soft delete)
 * If it was never synced (local-only), hard delete it
 */
export async function deleteNote(id) {
  const db = await getDb();
  const existing = await db.get(STORE_NAME, id);
  if (!existing) return;

  if (existing.syncStatus === 'pending_create') {
    // Never synced to server, just remove locally
    await db.delete(STORE_NAME, id);
  } else {
    // Mark for deletion so sync engine can delete from server
    await db.put(STORE_NAME, { ...existing, syncStatus: 'pending_delete' });
  }
}

/**
 * Get all notes that need to be synced to the server
 */
export async function getPendingNotes() {
  const db = await getDb();
  const all = await db.getAll(STORE_NAME);
  return all.filter(
    (n) =>
      n.syncStatus === 'pending_create' ||
      n.syncStatus === 'pending_update' ||
      n.syncStatus === 'pending_delete'
  );
}

/**
 * Bulk upsert notes from server (marks them as synced)
 */
export async function bulkUpsertFromServer(notes) {
  const db = await getDb();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  const store = tx.objectStore(STORE_NAME);

  for (const note of notes) {
    const existing = await store.get(note.id);
    // Don't overwrite local pending changes
    if (
      existing &&
      (existing.syncStatus === 'pending_update' ||
        existing.syncStatus === 'pending_delete')
    ) {
      continue;
    }
    await store.put({ ...note, syncStatus: 'synced' });
  }

  await tx.done;
}

/**
 * Remove notes from IndexedDB that no longer exist on server
 */
export async function removeDeletedFromServer(serverNoteIds, userId) {
  const db = await getDb();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  const store = tx.objectStore(STORE_NAME);
  const localNotes = await store.index('userId').getAll(userId);

  for (const local of localNotes) {
    if (
      local.syncStatus === 'synced' &&
      !serverNoteIds.includes(local.id)
    ) {
      await store.delete(local.id);
    }
  }

  await tx.done;
}

/**
 * Mark a note as synced (after successful server push)
 */
export async function markSynced(id, serverId = null) {
  const db = await getDb();
  const existing = await db.get(STORE_NAME, id);
  if (!existing) return;

  if (serverId && serverId !== id) {
    // Note was created locally with a temp ID, now has a server ID
    await db.delete(STORE_NAME, id);
    await db.put(STORE_NAME, {
      ...existing,
      id: serverId,
      syncStatus: 'synced',
    });
  } else {
    await db.put(STORE_NAME, { ...existing, syncStatus: 'synced' });
  }
}

/**
 * Hard delete a note after server confirms deletion
 */
export async function hardDelete(id) {
  const db = await getDb();
  await db.delete(STORE_NAME, id);
}

/**
 * Clear all notes for a user (used on logout)
 */
export async function clearUserNotes(userId) {
  const db = await getDb();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  const store = tx.objectStore(STORE_NAME);
  const notes = await store.index('userId').getAll(userId);

  for (const note of notes) {
    await store.delete(note.id);
  }

  await tx.done;
}
