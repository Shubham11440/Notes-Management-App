import axios from 'axios';

const rawBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
const baseURL =
  typeof rawBaseUrl === 'string' ? rawBaseUrl.trim().replace(/\/+$/, '') : '';

if (!baseURL) {
  throw new Error('EXPO_PUBLIC_API_BASE_URL is not configured');
}

const SUPPORTED_NOTE_FIELDS = ['title', 'body', 'color', 'pinned'];
const SUPPORTED_CREATE_FIELDS = [...SUPPORTED_NOTE_FIELDS, 'clientId'];

const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

function normalizeRemoteId(remoteId) {
  if (typeof remoteId !== 'string' || !remoteId.trim()) {
    throw new Error('A valid remoteId is required');
  }

  return encodeURIComponent(remoteId.trim());
}

function pickNoteFields(note, supportedFields = SUPPORTED_NOTE_FIELDS) {
  const payload = {};

  if (!note || typeof note !== 'object' || Array.isArray(note)) {
    return payload;
  }

  supportedFields.forEach((field) => {
    if (
      Object.prototype.hasOwnProperty.call(note, field) &&
      note[field] !== undefined
    ) {
      payload[field] = note[field];
    }
  });

  return payload;
}

function normalizeApiError(error) {
  const status = error?.response?.status;
  const backendMessage = error?.response?.data?.message;
  const message =
    typeof backendMessage === 'string' && backendMessage.trim()
      ? backendMessage.trim()
      : typeof status === 'number'
        ? `Request failed with status ${status}`
        : 'Unable to reach the notes API';

  const apiError = new Error(message);
  apiError.name = 'NotesApiError';

  if (typeof status === 'number') {
    apiError.status = status;
  }

  if (typeof error?.code === 'string' && error.code) {
    apiError.code = error.code;
  }

  return apiError;
}

async function requestData(request) {
  try {
    const response = await request(apiClient);
    return response.data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getNotes() {
  return requestData((client) => client.get('/api/notes'));
}

export async function getNoteById(remoteId) {
  const id = normalizeRemoteId(remoteId);
  return requestData((client) => client.get(`/api/notes/${id}`));
}

export async function createNote(note) {
  return requestData((client) =>
    client.post('/api/notes', pickNoteFields(note, SUPPORTED_CREATE_FIELDS)),
  );
}

export async function updateNote(remoteId, changes) {
  const id = normalizeRemoteId(remoteId);
  return requestData((client) =>
    client.patch(`/api/notes/${id}`, pickNoteFields(changes)),
  );
}

export async function deleteNote(remoteId) {
  const id = normalizeRemoteId(remoteId);
  return requestData((client) => client.delete(`/api/notes/${id}`));
}
