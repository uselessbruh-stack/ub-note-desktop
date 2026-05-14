import { useState, useEffect, useCallback } from 'react';
import { auth, logoutUser, getUserName } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { useNotes } from './syncEngine';

import TitleBar from './components/TitleBar';
import AuthPage from './components/AuthPage';
import Header from './components/Header';
import InputBar from './components/InputBar';
import NoteCard from './components/NoteCard';
import NoteModal from './components/NoteModal';

function App() {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('ub-note-theme') || 'dark';
  });
  const [toast, setToast] = useState(null);
  const [userName, setUserName] = useState(null);

  // Offline-first notes via sync engine
  const {
    notes,
    addNote,
    updateNote,
    deleteNote,
    toggleCheck,
    selectOption,
    syncStatus,
    isOnline,
  } = useNotes(user);

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ub-note-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Show toast
  const showToast = useCallback((message) => {
    setToast(message);
    setTimeout(() => setToast(null), 2500);
  }, []);

  // Firebase Auth — listen for auth state
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthChecked(true);
      if (currentUser) {
        const name = await getUserName(currentUser.uid);
        setUserName(name || currentUser.displayName || null);
      } else {
        setUserName(null);
      }
    });

    return () => unsubAuth();
  }, []);

  // Logout
  const handleLogout = async () => {
    await logoutUser();
    showToast('Signed out');
  };

  // CRUD Operations (wrapped with toasts)
  const handleAddNote = async (noteData) => {
    if (!user) return;
    try {
      await addNote(noteData);
      showToast(isOnline ? 'Note created ✨' : 'Note saved locally ✨');
    } catch (error) {
      console.error('Error adding note:', error);
      showToast('Failed to create note');
    }
  };

  const handleUpdateNote = async (noteId, updatedData) => {
    try {
      await updateNote(noteId, updatedData);
      showToast(isOnline ? 'Note updated ✅' : 'Note saved locally ✅');
    } catch (error) {
      console.error('Error updating note:', error);
      showToast('Failed to update note');
    }
  };

  const handleDeleteNote = async (noteId) => {
    try {
      await deleteNote(noteId);
      showToast(isOnline ? 'Note deleted 🗑️' : 'Note will be deleted when online 🗑️');
    } catch (error) {
      console.error('Error deleting note:', error);
      showToast('Failed to delete note');
    }
  };

  // Show loading while checking auth state
  if (!authChecked) {
    return (
      <>
        <TitleBar isOnline={isOnline} syncStatus={syncStatus} />
        <div className="auth-loading-screen">
          <div className="auth-loading-spinner"></div>
        </div>
      </>
    );
  }

  // Show auth page if not logged in
  if (!user) {
    return (
      <>
        <TitleBar isOnline={isOnline} syncStatus={syncStatus} />
        <AuthPage onAuthSuccess={(u) => setUser(u)} />
        {toast && <div className="toast">{toast}</div>}
      </>
    );
  }

  return (
    <>
      <TitleBar isOnline={isOnline} syncStatus={syncStatus} />

      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        userName={userName}
        userEmail={user.email}
        onLogout={handleLogout}
        isOnline={isOnline}
        syncStatus={syncStatus}
      />

      <div className="app-container">
        <InputBar onSubmit={handleAddNote} />

        {notes.length === 0 ? (
          <div className="notes-empty">
            <div className="notes-empty-icon">📝</div>
            <h3>No notes yet</h3>
            <p>Click above to create your first note</p>
          </div>
        ) : (
          <>
            <div className="notes-section-title">
              Your Notes ({notes.length})
            </div>
            <div className="notes-grid">
              {notes.map((note, index) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  index={index}
                  onEdit={setEditingNote}
                  onDelete={handleDeleteNote}
                  onToggleCheck={toggleCheck}
                  onSelectOption={selectOption}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {editingNote && (
        <NoteModal
          note={editingNote}
          onClose={() => setEditingNote(null)}
          onSave={handleUpdateNote}
        />
      )}

      {toast && (
        <div className="toast">
          {toast}
        </div>
      )}
    </>
  );
}

export default App;
