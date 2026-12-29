import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_NOTE_COLOR, isValidNoteColor } from './noteColors';

export const NOTES_STORAGE_KEY = '@notes-management/notes';

const SYNC_STATES = [
  'synced',
  'pendingCreate',
  'pendingUpdate',
  'pendingDelete',
];

let writeQueue = Promise.resolve();

function isValidTimestamp(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function normalizeNote(rawNote) {
  if (
    !rawNote ||
    typeof rawNote !== 'object' ||
    Array.isArray(rawNote) ||
    typeof rawNote.id !== 'string' ||
    !rawNote.id.trim()
  ) {
    return null;
  }

  const hasCreatedAt = isValidTimestamp(rawNote.createdAt);
  const hasUpdatedAt = isValidTimestamp(rawNote.updatedAt);
  const now = Date.now();
  const createdAt = hasCreatedAt
    ? rawNote.createdAt
    : hasUpdatedAt
      ? rawNote.updatedAt
      : now;
  const updatedAt = hasUpdatedAt ? rawNote.updatedAt : createdAt;
  const remoteId =
    typeof rawNote.remoteId === 'string' && rawNote.remoteId.trim()
      ? rawNote.remoteId.trim()
      : null;
  const syncState = SYNC_STATES.includes(rawNote.syncState)
    ? rawNote.syncState
    : remoteId
      ? 'synced'
      : 'pendingCreate';
  const serverUpdatedAt = isValidTimestamp(rawNote.serverUpdatedAt)
    ? rawNote.serverUpdatedAt
    : null;
  const syncError =
    typeof rawNote.syncError === 'string' && rawNote.syncError.trim()
      ? rawNote.syncError.trim()
      : null;

  return {
    id: rawNote.id,
    title: typeof rawNote.title === 'string' ? rawNote.title : '',
    body: typeof rawNote.body === 'string' ? rawNote.body : '',
    color: isValidNoteColor(rawNote.color)
      ? rawNote.color
      : DEFAULT_NOTE_COLOR,
    pinned: typeof rawNote.pinned === 'boolean' ? rawNote.pinned : false,
    createdAt,
    updatedAt,
    remoteId,
    syncState,
    serverUpdatedAt,
    syncError,
  };
}

function normalizeNotes(parsedNotes) {
  const seenIds = new Set();
  const notes = [];

  parsedNotes.forEach((rawNote) => {
    const note = normalizeNote(rawNote);
    if (!note || seenIds.has(note.id)) {
      return;
    }
    seenIds.add(note.id);
    notes.push(note);
  });

  return notes;
}

export async function loadNotes() {
  let storedNotes;

  try {
    storedNotes = await AsyncStorage.getItem(NOTES_STORAGE_KEY);
  } catch {
    return { notes: [], ok: false };
  }

  if (storedNotes === null || storedNotes === undefined) {
    return { notes: [], ok: true };
  }

  let parsedNotes;
  try {
    parsedNotes = JSON.parse(storedNotes);
  } catch {
    return { notes: [], ok: true };
  }

  if (!Array.isArray(parsedNotes)) {
    return { notes: [], ok: true };
  }

  return { notes: normalizeNotes(parsedNotes), ok: true };
}

export function saveNotes(notes) {
  let serializedNotes;

  try {
    serializedNotes = JSON.stringify(notes);
  } catch {
    return Promise.resolve(false);
  }

  if (typeof serializedNotes !== 'string') {
    return Promise.resolve(false);
  }

  const write = writeQueue.then(async () => {
    try {
      await AsyncStorage.setItem(NOTES_STORAGE_KEY, serializedNotes);
      return true;
    } catch {
      return false;
    }
  });

  writeQueue = write;
  return write;
}
