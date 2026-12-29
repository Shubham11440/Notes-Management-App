import { DEFAULT_NOTE_COLOR, isValidNoteColor } from './noteColors';

const NOTE_FIELDS = ['title', 'body', 'color', 'pinned'];
const SYNC_PRIORITY = ['pendingDelete', 'pendingUpdate', 'pendingCreate'];
const MAX_NOTE_OPERATIONS_PER_DRAIN = 6;

function getNoteFields(note) {
  return {
    title: note.title,
    body: note.body,
    color: note.color,
    pinned: note.pinned,
  };
}

function fieldsMatch(note, snapshot) {
  return NOTE_FIELDS.every((field) => note[field] === snapshot[field]);
}

function getErrorStatus(error) {
  return typeof error?.status === 'number' ? error.status : null;
}

function getErrorMessage(error) {
  const message = typeof error?.message === 'string' ? error.message.trim() : '';
  return message || 'Unable to sync note';
}

function classifySyncError(error) {
  const status = getErrorStatus(error);

  if (status === 401 || status === 403) {
    return 'auth';
  }

  if (
    status === null ||
    status < 400 ||
    status === 408 ||
    status === 425 ||
    status === 429 ||
    status >= 500
  ) {
    return 'transient';
  }

  return 'blocked';
}

function parseEpoch(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string' && value.trim()) {
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

export function mapRemoteNote(remote) {
  if (!remote || typeof remote !== 'object' || Array.isArray(remote)) {
    return null;
  }

  const remoteId =
    typeof remote._id === 'string' && remote._id.trim()
      ? remote._id.trim()
      : null;

  if (!remoteId) {
    return null;
  }

  const now = Date.now();
  const serverUpdatedAt = parseEpoch(remote.updatedAt);
  const createdAtValue = parseEpoch(remote.createdAt);
  const updatedAt = serverUpdatedAt ?? createdAtValue ?? now;
  const createdAt = createdAtValue ?? updatedAt;

  return {
    id: remoteId,
    title: typeof remote.title === 'string' ? remote.title : '',
    body: typeof remote.body === 'string' ? remote.body : '',
    color: isValidNoteColor(remote.color) ? remote.color : DEFAULT_NOTE_COLOR,
    pinned: typeof remote.pinned === 'boolean' ? remote.pinned : false,
    createdAt,
    updatedAt,
    remoteId,
    syncState: 'synced',
    serverUpdatedAt,
    syncError: null,
  };
}

export function mergeRemoteNotes(localNotes, remoteNotes) {
  if (!Array.isArray(localNotes) || !Array.isArray(remoteNotes)) {
    return localNotes;
  }

  const localByRemoteId = new Map();
  const usedLocalIds = new Set();

  localNotes.forEach((note) => {
    if (!note || typeof note.id !== 'string') {
      return;
    }
    usedLocalIds.add(note.id);
    if (
      typeof note.remoteId === 'string' &&
      note.remoteId &&
      !localByRemoteId.has(note.remoteId)
    ) {
      localByRemoteId.set(note.remoteId, note);
    }
  });

  const seenRemoteIds = new Set();
  const updatesById = new Map();
  const additions = [];

  remoteNotes.forEach((remoteNote) => {
    const mapped = mapRemoteNote(remoteNote);

    if (!mapped || seenRemoteIds.has(mapped.remoteId)) {
      return;
    }

    seenRemoteIds.add(mapped.remoteId);
    const localNote = localByRemoteId.get(mapped.remoteId);

    if (!localNote) {
      let localId = mapped.remoteId;
      let suffix = 1;

      while (usedLocalIds.has(localId)) {
        localId = `remote-${mapped.remoteId}-${suffix}`;
        suffix += 1;
      }

      usedLocalIds.add(localId);
      additions.push({ ...mapped, id: localId });
      return;
    }

    if (localNote.syncState !== 'synced') {
      return;
    }

    if (
      localNote.serverUpdatedAt === mapped.serverUpdatedAt &&
      fieldsMatch(localNote, mapped)
    ) {
      return;
    }

    updatesById.set(localNote.id, {
      ...localNote,
      title: mapped.title,
      body: mapped.body,
      color: mapped.color,
      pinned: mapped.pinned,
      updatedAt: mapped.updatedAt,
      serverUpdatedAt: mapped.serverUpdatedAt,
      syncState: 'synced',
      syncError: null,
    });
  });

  if (updatesById.size === 0 && additions.length === 0) {
    return localNotes;
  }

  const mergedLocal = localNotes.map((note) => {
    if (!note || !updatesById.has(note.id)) {
      return note;
    }
    return updatesById.get(note.id);
  });

  return [...mergedLocal, ...additions];
}

function replaceNote(notes, noteId, updater) {
  let changed = false;
  const nextNotes = notes.map((note) => {
    if (note.id !== noteId) {
      return note;
    }

    const updatedNote = updater(note);
    if (updatedNote === note) {
      return note;
    }

    changed = true;
    return updatedNote;
  });

  return changed ? nextNotes : notes;
}

function pickNextNote(notes) {
  if (!Array.isArray(notes)) {
    return null;
  }

  for (const state of SYNC_PRIORITY) {
    const note = notes.find(
      (candidate) =>
        candidate &&
        candidate.syncState === state &&
        !candidate.syncError,
    );

    if (note) {
      return note;
    }
  }

  return null;
}

export function createNoteSyncEngine({ getNotes, commitNotes, getApi }) {
  let activePromise = null;
  let rerunRequested = false;

  function markNoteBlocked(noteId, message) {
    commitNotes((notes) =>
      replaceNote(notes, noteId, (note) =>
        note.syncError === message
          ? note
          : { ...note, syncError: message },
      ),
    );
  }

  function removeTombstone(noteId) {
    commitNotes((notes) => {
      const note = notes.find((candidate) => candidate.id === noteId);
      if (!note || note.syncState !== 'pendingDelete') {
        return notes;
      }
      return notes.filter((candidate) => candidate.id !== noteId);
    });
  }

  function handleRequestError(noteId, error) {
    const classification = classifySyncError(error);

    if (classification === 'transient') {
      return 'transient';
    }

    if (classification === 'auth') {
      return 'auth';
    }

    markNoteBlocked(noteId, getErrorMessage(error));
    return 'blocked';
  }

  async function syncCreate(api, note) {
    const snapshot = getNoteFields(note);
    let remoteNote;

    try {
      remoteNote = await api.createNote({
        ...snapshot,
        clientId: note.id,
      });
    } catch (error) {
      return handleRequestError(note.id, error);
    }

    const mapped = mapRemoteNote(remoteNote);
    if (!mapped) {
      markNoteBlocked(note.id, 'Invalid note response from server');
      return 'blocked';
    }

    commitNotes((notes) =>
      replaceNote(notes, note.id, (currentNote) => {
        if (currentNote.syncState === 'pendingDelete') {
          return {
            ...currentNote,
            remoteId: currentNote.remoteId || mapped.remoteId,
            serverUpdatedAt: mapped.serverUpdatedAt,
          };
        }

        const currentMatchesSnapshot = fieldsMatch(currentNote, snapshot);
        const serverMatchesSnapshot = fieldsMatch(mapped, snapshot);
        const useServerContent =
          currentMatchesSnapshot && serverMatchesSnapshot;
        const baseNote = useServerContent
          ? {
              ...currentNote,
              title: mapped.title,
              body: mapped.body,
              color: mapped.color,
              pinned: mapped.pinned,
            }
          : currentNote;

        return {
          ...baseNote,
          remoteId: mapped.remoteId,
          serverUpdatedAt: mapped.serverUpdatedAt,
          syncState: useServerContent ? 'synced' : 'pendingUpdate',
          syncError: null,
        };
      }),
    );

    return 'done';
  }

  async function syncUpdate(api, note) {
    const snapshot = getNoteFields(note);
    const requestRemoteId = note.remoteId;
    let remoteNote;

    try {
      remoteNote = await api.updateNote(requestRemoteId, snapshot);
    } catch (error) {
      const currentNote = getNotes().find(
        (candidate) => candidate.id === note.id,
      );

      if (!currentNote || currentNote.syncState === 'pendingDelete') {
        return 'done';
      }

      if (getErrorStatus(error) === 404) {
        commitNotes((notes) =>
          replaceNote(notes, note.id, (latestNote) => {
            if (
              latestNote.syncState === 'pendingDelete' ||
              latestNote.remoteId !== requestRemoteId
            ) {
              return latestNote;
            }

            return {
              ...latestNote,
              remoteId: null,
              syncState: 'pendingCreate',
              serverUpdatedAt: null,
              syncError: null,
            };
          }),
        );
        return 'done';
      }

      return handleRequestError(note.id, error);
    }

    const mapped = mapRemoteNote(remoteNote);
    if (!mapped) {
      markNoteBlocked(note.id, 'Invalid note response from server');
      return 'blocked';
    }

    commitNotes((notes) =>
      replaceNote(notes, note.id, (currentNote) => {
        if (currentNote.syncState === 'pendingDelete') {
          return {
            ...currentNote,
            remoteId: currentNote.remoteId || mapped.remoteId,
            serverUpdatedAt: mapped.serverUpdatedAt,
          };
        }

        if (currentNote.remoteId !== requestRemoteId) {
          return currentNote;
        }

        const unchanged = fieldsMatch(currentNote, snapshot);
        const baseNote = unchanged
          ? {
              ...currentNote,
              title: mapped.title,
              body: mapped.body,
              color: mapped.color,
              pinned: mapped.pinned,
            }
          : currentNote;

        return {
          ...baseNote,
          remoteId: mapped.remoteId,
          serverUpdatedAt: mapped.serverUpdatedAt,
          syncState: unchanged ? 'synced' : 'pendingUpdate',
          syncError: null,
        };
      }),
    );

    return 'done';
  }

  async function deleteRemoteNote(api, noteId, remoteId) {
    try {
      await api.deleteNote(remoteId);
    } catch (error) {
      if (getErrorStatus(error) === 404) {
        removeTombstone(noteId);
        return 'done';
      }

      return handleRequestError(noteId, error);
    }

    removeTombstone(noteId);
    return 'done';
  }

  async function syncDelete(api, note) {
    if (note.remoteId) {
      return deleteRemoteNote(api, note.id, note.remoteId);
    }

    const snapshot = getNoteFields(note);
    let remoteNote;

    try {
      remoteNote = await api.createNote({
        ...snapshot,
        clientId: note.id,
      });
    } catch (error) {
      const currentNote = getNotes().find(
        (candidate) => candidate.id === note.id,
      );

      if (!currentNote || currentNote.syncState !== 'pendingDelete') {
        return 'done';
      }

      return handleRequestError(note.id, error);
    }

    const mapped = mapRemoteNote(remoteNote);
    if (!mapped) {
      markNoteBlocked(note.id, 'Invalid note response from server');
      return 'blocked';
    }

    commitNotes((notes) =>
      replaceNote(notes, note.id, (currentNote) => {
        if (currentNote.syncState !== 'pendingDelete') {
          return currentNote;
        }

        return {
          ...currentNote,
          remoteId: mapped.remoteId,
          serverUpdatedAt: mapped.serverUpdatedAt,
        };
      }),
    );

    return deleteRemoteNote(api, note.id, mapped.remoteId);
  }

  async function syncNote(api, note) {
    if (note.syncState === 'pendingDelete') {
      return syncDelete(api, note);
    }

    if (note.remoteId) {
      return syncUpdate(api, note);
    }

    return syncCreate(api, note);
  }

  async function drainQueue(api) {
    const operationCounts = new Map();

    while (true) {
      const nextNote = pickNextNote(getNotes());
      if (!nextNote) {
        return 'complete';
      }

      const operationCount = (operationCounts.get(nextNote.id) || 0) + 1;
      if (operationCount > MAX_NOTE_OPERATIONS_PER_DRAIN) {
        markNoteBlocked(nextNote.id, 'Note sync could not be completed');
        continue;
      }
      operationCounts.set(nextNote.id, operationCount);

      const result = await syncNote(api, nextNote);
      if (result === 'transient' || result === 'auth') {
        return result;
      }
    }
  }

  async function pullRemoteNotes(api) {
    let remoteNotes;

    try {
      remoteNotes = await api.getNotes();
    } catch (error) {
      return classifySyncError(error) === 'auth' ? 'auth' : 'transient';
    }

    if (!Array.isArray(remoteNotes)) {
      return 'transient';
    }

    commitNotes((notes) => mergeRemoteNotes(notes, remoteNotes));
    return 'complete';
  }

  async function runSyncCycle() {
    let api;

    try {
      api = await getApi();
    } catch {
      return false;
    }

    const drainResult = await drainQueue(api);
    if (drainResult !== 'complete') {
      return false;
    }

    const pullResult = await pullRemoteNotes(api);
    return pullResult === 'complete';
  }

  function requestSync() {
    if (activePromise) {
      rerunRequested = true;
      return activePromise;
    }

    activePromise = (async () => {
      try {
        do {
          rerunRequested = false;
          const shouldContinue = await runSyncCycle();
          if (!shouldContinue) {
            rerunRequested = false;
            break;
          }
        } while (rerunRequested);
      } catch {
        rerunRequested = false;
      } finally {
        activePromise = null;
      }
    })();

    return activePromise;
  }

  return { requestSync };
}
