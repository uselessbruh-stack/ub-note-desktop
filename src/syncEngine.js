import { useState, useEffect, useCallback, useRef } from 'react';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import {
  getAllNotes,
  addNote as addNoteLocal,
  updateNote as updateNoteLocal,
  deleteNote as deleteNoteLocal,
  getPendingNotes,
  bulkUpsertFromServer,
  removeDeletedFromServer,
  markSynced,
  hardDelete,
  generateLocalId,
} from './offlineDb';

/**
 * Hook to track online/offline status
 */
export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

/**
 * Hook that provides offline-first notes with Firebase sync
 */
export function useNotes(user) {
  const [notes, setNotes] = useState([]);
  const [syncStatus, setSyncStatus] = useState('idle'); // 'idle' | 'syncing' | 'synced' | 'offline'
  const isOnline = useOnlineStatus();
  const unsubRef = useRef(null);
  const syncingRef = useRef(false);

  // Load notes from IndexedDB first (instant)
  const loadLocalNotes = useCallback(async () => {
    if (!user) {
      setNotes([]);
      return;
    }
    try {
      const localNotes = await getAllNotes(user.uid);
      localNotes.sort((a, b) => {
        const aTime = a.updated_at_ms || 0;
        const bTime = b.updated_at_ms || 0;
        return bTime - aTime;
      });
      setNotes(localNotes);
    } catch (err) {
      console.error('Error loading local notes:', err);
    }
  }, [user]);

  // Push pending local changes to Firebase
  const pushPendingChanges = useCallback(async () => {
    if (!user || syncingRef.current) return;
    syncingRef.current = true;
    setSyncStatus('syncing');

    try {
      const pending = await getPendingNotes();

      for (const note of pending) {
        if (note.userId !== user.uid) continue;

        try {
          if (note.syncStatus === 'pending_create') {
            // Create on server
            const noteData = {
              userId: user.uid,
              type: note.type,
              title: note.title,
              created_at: serverTimestamp(),
              updated_at: serverTimestamp(),
            };

            if (note.type === 'text') noteData.content = note.content;
            if (note.type === 'checklist') noteData.items = note.items;
            if (note.type === 'options') {
              noteData.question = note.question;
              noteData.options = note.options;
              noteData.selectedOption = note.selectedOption;
            }

            const docRef = await addDoc(collection(db, 'notes'), noteData);
            await markSynced(note.id, docRef.id);
          } else if (note.syncStatus === 'pending_update') {
            const updates = { updated_at: serverTimestamp() };
            if (note.title !== undefined) updates.title = note.title;
            if (note.content !== undefined) updates.content = note.content;
            if (note.items !== undefined) updates.items = note.items;
            if (note.question !== undefined) updates.question = note.question;
            if (note.options !== undefined) updates.options = note.options;
            if (note.selectedOption !== undefined) updates.selectedOption = note.selectedOption;

            await updateDoc(doc(db, 'notes', note.id), updates);
            await markSynced(note.id);
          } else if (note.syncStatus === 'pending_delete') {
            try {
              await deleteDoc(doc(db, 'notes', note.id));
            } catch (e) {
              // Doc may already be deleted on server
            }
            await hardDelete(note.id);
          }
        } catch (err) {
          console.error(`Sync error for note ${note.id}:`, err);
        }
      }

      setSyncStatus('synced');
    } catch (err) {
      console.error('Push sync error:', err);
    } finally {
      syncingRef.current = false;
    }
  }, [user]);

  // Set up Firebase real-time listener
  useEffect(() => {
    if (!user || !isOnline) {
      if (!isOnline) setSyncStatus('offline');
      return;
    }

    const q = query(
      collection(db, 'notes'),
      where('userId', '==', user.uid)
    );

    unsubRef.current = onSnapshot(
      q,
      async (snapshot) => {
        const serverNotes = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ...data,
            // Store timestamp as ms for IndexedDB (Firestore Timestamps aren't serializable)
            updated_at_ms: data.updated_at?.toMillis?.() || Date.now(),
            created_at_ms: data.created_at?.toMillis?.() || Date.now(),
            // Keep original for display
            updated_at: data.updated_at,
            created_at: data.created_at,
          };
        });

        // Sync server notes into IndexedDB
        await bulkUpsertFromServer(serverNotes);

        // Remove locally-cached notes that were deleted on server
        const serverIds = serverNotes.map((n) => n.id);
        await removeDeletedFromServer(serverIds, user.uid);

        // Reload from IndexedDB (merges server + local pending)
        await loadLocalNotes();
        setSyncStatus('synced');
      },
      (error) => {
        console.error('Firestore listener error:', error);
        setSyncStatus('offline');
      }
    );

    return () => {
      if (unsubRef.current) {
        unsubRef.current();
        unsubRef.current = null;
      }
    };
  }, [user, isOnline, loadLocalNotes]);

  // When coming online, push pending changes
  useEffect(() => {
    if (isOnline && user) {
      pushPendingChanges();
    } else if (!isOnline) {
      setSyncStatus('offline');
    }
  }, [isOnline, user, pushPendingChanges]);

  // Initial load from IndexedDB
  useEffect(() => {
    loadLocalNotes();
  }, [loadLocalNotes]);

  // CRUD operations (offline-first)
  const addNote = useCallback(
    async (noteData) => {
      if (!user) return;
      const localId = generateLocalId();
      const now = Date.now();

      const note = {
        id: localId,
        ...noteData,
        userId: user.uid,
        syncStatus: isOnline ? 'pending_create' : 'pending_create',
        created_at_ms: now,
        updated_at_ms: now,
      };

      await addNoteLocal(note);
      await loadLocalNotes();

      // If online, sync immediately
      if (isOnline) {
        // Small delay to let UI update first
        setTimeout(() => pushPendingChanges(), 100);
      }

      return note;
    },
    [user, isOnline, loadLocalNotes, pushPendingChanges]
  );

  const updateNote = useCallback(
    async (noteId, updatedData) => {
      const syncStatus = isOnline ? 'pending_update' : 'pending_update';
      await updateNoteLocal(noteId, {
        ...updatedData,
        syncStatus,
        updated_at_ms: Date.now(),
      });
      await loadLocalNotes();

      if (isOnline) {
        setTimeout(() => pushPendingChanges(), 100);
      }
    },
    [isOnline, loadLocalNotes, pushPendingChanges]
  );

  const deleteNote = useCallback(
    async (noteId) => {
      await deleteNoteLocal(noteId);
      await loadLocalNotes();

      if (isOnline) {
        setTimeout(() => pushPendingChanges(), 100);
      }
    },
    [isOnline, loadLocalNotes, pushPendingChanges]
  );

  const toggleCheck = useCallback(
    async (noteId, itemIndex) => {
      const note = notes.find((n) => n.id === noteId);
      if (!note || !note.items) return;

      const updatedItems = note.items.map((item, i) =>
        i === itemIndex ? { ...item, checked: !item.checked } : item
      );

      await updateNote(noteId, { items: updatedItems });
    },
    [notes, updateNote]
  );

  const selectOption = useCallback(
    async (noteId, optionIndex) => {
      await updateNote(noteId, { selectedOption: optionIndex });
    },
    [updateNote]
  );

  return {
    notes,
    addNote,
    updateNote,
    deleteNote,
    toggleCheck,
    selectOption,
    syncStatus,
    isOnline,
    loadLocalNotes,
  };
}
