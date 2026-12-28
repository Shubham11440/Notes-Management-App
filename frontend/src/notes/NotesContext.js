import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  DEFAULT_NOTE_COLOR,
  isValidNoteColor,
} from './noteColors';
import { loadNotes, saveNotes } from './noteStorage';

const NotesContext = createContext(null);

function generateNoteId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function sanitizeText(value) {
  return typeof value === 'string' ? value : '';
}

function sanitizeColor(color) {
  return isValidNoteColor(color) ? color : DEFAULT_NOTE_COLOR;
}

export function NotesProvider({ children }) {
  const [notes, setNotes] = useState([]);
  const [hydrated, setHydrated] = useState(false);
  const [persistenceEnabled, setPersistenceEnabled] = useState(false);
  const hydratedNotesRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    loadNotes()
      .then(({ notes: storedNotes, ok }) => {
        if (cancelled) {
          return;
        }
        hydratedNotesRef.current = storedNotes;
        setNotes(storedNotes);
        setPersistenceEnabled(ok);
        setHydrated(true);
      })
      .catch(() => {
        if (cancelled) {
          return;
        }
        hydratedNotesRef.current = [];
        setNotes([]);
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
    if (notes === hydratedNotesRef.current) {
      return;
    }
    saveNotes(notes);
  }, [hydrated, persistenceEnabled, notes]);

  const getNote = useCallback(
    (id) => notes.find((note) => note.id === id) || null,
    [notes],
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
      };

      setNotes((current) => [note, ...current]);
      return note;
    },
    [],
  );

  const updateNote = useCallback((id, changes = {}) => {
    setNotes((current) =>
      current.map((note) => {
        if (note.id !== id) {
          return note;
        }

        const nextTitle =
          typeof changes.title === 'string' ? changes.title : note.title;
        const nextBody =
          typeof changes.body === 'string' ? changes.body : note.body;

        if (nextTitle === note.title && nextBody === note.body) {
          return note;
        }

        return {
          ...note,
          title: nextTitle,
          body: nextBody,
          updatedAt: Date.now(),
        };
      }),
    );
  }, []);

  const deleteNote = useCallback((id) => {
    setNotes((current) => current.filter((note) => note.id !== id));
  }, []);

  const togglePin = useCallback((id) => {
    setNotes((current) =>
      current.map((note) =>
        note.id === id ? { ...note, pinned: !note.pinned } : note,
      ),
    );
  }, []);

  const setNoteColor = useCallback((id, color) => {
    if (!isValidNoteColor(color)) {
      return;
    }

    setNotes((current) =>
      current.map((note) =>
        note.id === id && note.color !== color ? { ...note, color } : note,
      ),
    );
  }, []);

  const value = useMemo(
    () => ({
      notes,
      isHydrated: hydrated,
      getNote,
      createNote,
      updateNote,
      deleteNote,
      togglePin,
      setNoteColor,
    }),
    [
      notes,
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
