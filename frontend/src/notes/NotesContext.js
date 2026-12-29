import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';
import { DEFAULT_NOTE_COLOR, isValidNoteColor } from './noteColors';
import { loadNotes, saveNotes } from './noteStorage';
import { createNoteSyncEngine } from './noteSync';

const NotesContext = createContext(null);

let notesApiPromise = null;

function loadNotesApi() {
  if (!notesApiPromise) {
    notesApiPromise = import('../api/notesApi').catch((error) => {
      notesApiPromise = null;
      throw error;
    });
  }

  return notesApiPromise;
}

function generateNoteId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function sanitizeText(value) {
  return typeof value === 'string' ? value : '';
}

function sanitizeColor(color) {
  return isValidNoteColor(color) ? color : DEFAULT_NOTE_COLOR;
}

function markNoteLocallyChanged(note) {
  return {
    ...note,
    syncState: note.remoteId ? 'pendingUpdate' : 'pendingCreate',
    syncError: null,
  };
}

export function NotesProvider({ children }) {
  const [allNotes, setAllNotes] = useState([]);
  const [hydrated, setHydrated] = useState(false);
  const [persistenceEnabled, setPersistenceEnabled] = useState(false);
  const hydratedNotesRef = useRef(null);
  const allNotesRef = useRef([]);

  const commitAllNotes = useCallback((updater) => {
    const currentNotes = allNotesRef.current;
    const nextNotes =
      typeof updater === 'function' ? updater(currentNotes) : updater;

    if (nextNotes === currentNotes) {
      return currentNotes;
    }

    allNotesRef.current = nextNotes;
    setAllNotes(nextNotes);
    return nextNotes;
  }, []);

  const syncEngineRef = useRef(null);
  if (!syncEngineRef.current) {
    syncEngineRef.current = createNoteSyncEngine({
      getNotes: () => allNotesRef.current,
      commitNotes: commitAllNotes,
      getApi: loadNotesApi,
    });
  }

  useEffect(() => {
    let cancelled = false;

    loadNotes()
      .then(({ notes: storedNotes, ok }) => {
        if (cancelled) {
          return;
        }
        hydratedNotesRef.current = storedNotes;
        allNotesRef.current = storedNotes;
        setAllNotes(storedNotes);
        setPersistenceEnabled(ok);
        setHydrated(true);
      })
      .catch(() => {
        if (cancelled) {
          return;
        }
        const emptyNotes = [];
        hydratedNotesRef.current = emptyNotes;
        allNotesRef.current = emptyNotes;
        setAllNotes(emptyNotes);
        setPersistenceEnabled(false);
        setHydrated(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated || !persistenceEnabled) {
      return;
    }
    if (allNotes === hydratedNotesRef.current) {
      return;
    }
    saveNotes(allNotes);
  }, [hydrated, persistenceEnabled, allNotes]);

  useEffect(() => {
    if (!hydrated) {
      return undefined;
    }

    syncEngineRef.current.requestSync();
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        syncEngineRef.current.requestSync();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [hydrated]);

  const visibleNotes = useMemo(
    () => allNotes.filter((note) => note.syncState !== 'pendingDelete'),
    [allNotes],
  );

  const getNote = useCallback(
    (id) => visibleNotes.find((note) => note.id === id) || null,
    [visibleNotes],
  );

  const createNote = useCallback(
    ({ title = '', body = '', color = DEFAULT_NOTE_COLOR, pinned = false } = {}) => {
      const safeTitle = sanitizeText(title);
      const safeBody = sanitizeText(body);

      if (!safeTitle.trim() && !safeBody.trim()) {
        return null;
      }

      const now = Date.now();
      const note = {
        id: generateNoteId(),
        title: safeTitle,
        body: safeBody,
        color: sanitizeColor(color),
        pinned: Boolean(pinned),
        createdAt: now,
        updatedAt: now,
        remoteId: null,
        syncState: 'pendingCreate',
        serverUpdatedAt: null,
        syncError: null,
      };

      commitAllNotes((current) => [note, ...current]);
      syncEngineRef.current.requestSync();
      return note;
    },
    [commitAllNotes],
  );

  const updateNote = useCallback(
    (id, changes = {}) => {
      const previousNotes = allNotesRef.current;

      commitAllNotes((current) => {
        let changed = false;
        const nextNotes = current.map((note) => {
          if (note.id !== id || note.syncState === 'pendingDelete') {
            return note;
          }

          const nextTitle =
            typeof changes.title === 'string' ? changes.title : note.title;
          const nextBody =
            typeof changes.body === 'string' ? changes.body : note.body;

          if (nextTitle === note.title && nextBody === note.body) {
            return note;
          }

          changed = true;
          return markNoteLocallyChanged({
            ...note,
            title: nextTitle,
            body: nextBody,
            updatedAt: Date.now(),
          });
        });

        return changed ? nextNotes : current;
      });

      if (allNotesRef.current !== previousNotes) {
        syncEngineRef.current.requestSync();
      }
    },
    [commitAllNotes],
  );

  const deleteNote = useCallback(
    (id) => {
      const previousNotes = allNotesRef.current;

      commitAllNotes((current) => {
        let changed = false;
        const nextNotes = current.map((note) => {
          if (note.id !== id || note.syncState === 'pendingDelete') {
            return note;
          }

          changed = true;
          return {
            ...note,
            syncState: 'pendingDelete',
            syncError: null,
          };
        });

        return changed ? nextNotes : current;
      });

      if (allNotesRef.current !== previousNotes) {
        syncEngineRef.current.requestSync();
      }
    },
    [commitAllNotes],
  );

  const togglePin = useCallback(
    (id) => {
      const previousNotes = allNotesRef.current;

      commitAllNotes((current) => {
        let changed = false;
        const nextNotes = current.map((note) => {
          if (note.id !== id || note.syncState === 'pendingDelete') {
            return note;
          }

          changed = true;
          return markNoteLocallyChanged({
            ...note,
            pinned: !note.pinned,
          });
        });

        return changed ? nextNotes : current;
      });

      if (allNotesRef.current !== previousNotes) {
        syncEngineRef.current.requestSync();
      }
    },
    [commitAllNotes],
  );

  const setNoteColor = useCallback(
    (id, color) => {
      if (!isValidNoteColor(color)) {
        return;
      }

      const previousNotes = allNotesRef.current;

      commitAllNotes((current) => {
        let changed = false;
        const nextNotes = current.map((note) => {
          if (
            note.id !== id ||
            note.syncState === 'pendingDelete' ||
            note.color === color
          ) {
            return note;
          }

          changed = true;
          return markNoteLocallyChanged({
            ...note,
            color,
          });
        });

        return changed ? nextNotes : current;
      });

      if (allNotesRef.current !== previousNotes) {
        syncEngineRef.current.requestSync();
      }
    },
    [commitAllNotes],
  );

  const value = useMemo(
    () => ({
      notes: visibleNotes,
      isHydrated: hydrated,
      getNote,
      createNote,
      updateNote,
      deleteNote,
      togglePin,
      setNoteColor,
    }),
    [
      visibleNotes,
      hydrated,
      getNote,
      createNote,
      updateNote,
      deleteNote,
      togglePin,
      setNoteColor,
    ],
  );

  if (!hydrated) {
    return null;
  }

  return (
    <NotesContext.Provider value={value}>{children}</NotesContext.Provider>
  );
}

export function useNotes() {
  const context = useContext(NotesContext);
  if (!context) {
    throw new Error('useNotes must be used within a NotesProvider');
  }
  return context;
}
