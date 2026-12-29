import Note from '../models/Note.js';

const ALLOWED_FIELDS = ['title', 'body', 'color', 'pinned'];
const ALLOWED_COLORS = ['paper', 'sand', 'sage', 'clay', 'lilac', 'mist'];
const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

function isValidObjectId(id) {
  return typeof id === 'string' && OBJECT_ID_PATTERN.test(id);
}

function validateNotePayload(payload, { requireAtLeastOneField = false } = {}) {
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
    return { error: 'Request body must be a JSON object' };
  }

  const keys = Object.keys(payload);
  const unknownFields = keys.filter((key) => !ALLOWED_FIELDS.includes(key));

  if (unknownFields.length > 0) {
    return { error: `Invalid field(s): ${unknownFields.join(', ')}` };
  }

  if (requireAtLeastOneField && keys.length === 0) {
    return { error: 'No fields provided to update' };
  }

  const data = {};

  for (const key of keys) {
    const value = payload[key];

    if (key === 'title') {
      if (typeof value !== 'string') {
        return { error: 'title must be a string' };
      }
      if (value.trim().length > 200) {
        return { error: 'title must be at most 200 characters' };
      }
    } else if (key === 'body') {
      if (typeof value !== 'string') {
        return { error: 'body must be a string' };
      }
      if (value.length > 20000) {
        return { error: 'body must be at most 20000 characters' };
      }
    } else if (key === 'color') {
      if (typeof value !== 'string' || !ALLOWED_COLORS.includes(value)) {
        return { error: `color must be one of: ${ALLOWED_COLORS.join(', ')}` };
      }
    } else if (key === 'pinned') {
      if (typeof value !== 'boolean') {
        return { error: 'pinned must be a boolean' };
      }
    }

    data[key] = value;
  }

  return { data };
}

function handleControllerError(res, error) {
  if (error?.name === 'ValidationError' || error?.name === 'CastError') {
    return res.status(400).json({
      status: 'error',
      message: error.name === 'CastError' ? 'Invalid note ID' : 'Invalid note data',
    });
  }

  console.error('Note controller error:', error?.message || error);
  return res.status(500).json({
    status: 'error',
    message: 'Internal server error',
  });
}

export async function getNotes(req, res) {
  try {
    const notes = await Note.find().sort({ pinned: -1, updatedAt: -1 });
    return res.status(200).json({ status: 'success', data: notes });
  } catch (error) {
    return handleControllerError(res, error);
  }
}

export async function getNoteById(req, res) {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({ status: 'error', message: 'Invalid note ID' });
  }

  try {
    const note = await Note.findById(id);

    if (!note) {
      return res.status(404).json({ status: 'error', message: 'Note not found' });
    }

    return res.status(200).json({ status: 'success', data: note });
  } catch (error) {
    return handleControllerError(res, error);
  }
}

export async function createNote(req, res) {
  const payload = req.body === undefined ? {} : req.body;
  const validation = validateNotePayload(payload);

  if (validation.error) {
    return res.status(400).json({ status: 'error', message: validation.error });
  }

  try {
    const note = await Note.create(validation.data);
    return res.status(201).json({ status: 'success', data: note });
  } catch (error) {
    return handleControllerError(res, error);
  }
}

export async function updateNote(req, res) {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({ status: 'error', message: 'Invalid note ID' });
  }

  const payload = req.body === undefined ? {} : req.body;
  const validation = validateNotePayload(payload, { requireAtLeastOneField: true });

  if (validation.error) {
    return res.status(400).json({ status: 'error', message: validation.error });
  }

  try {
    const note = await Note.findByIdAndUpdate(id, validation.data, {
      new: true,
      runValidators: true,
    });

    if (!note) {
      return res.status(404).json({ status: 'error', message: 'Note not found' });
    }

    return res.status(200).json({ status: 'success', data: note });
  } catch (error) {
    return handleControllerError(res, error);
  }
}

export async function patchNote(req, res) {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({ status: 'error', message: 'Invalid note ID' });
  }

  const payload = req.body === undefined ? {} : req.body;
  const validation = validateNotePayload(payload, { requireAtLeastOneField: true });

  if (validation.error) {
    return res.status(400).json({ status: 'error', message: validation.error });
  }

  try {
    const note = await Note.findByIdAndUpdate(id, validation.data, {
      new: true,
      runValidators: true,
    });

    if (!note) {
      return res.status(404).json({ status: 'error', message: 'Note not found' });
    }

    return res.status(200).json({ status: 'success', data: note });
  } catch (error) {
    return handleControllerError(res, error);
  }
}

export async function deleteNote(req, res) {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({ status: 'error', message: 'Invalid note ID' });
  }

  try {
    const note = await Note.findByIdAndDelete(id);

    if (!note) {
      return res.status(404).json({ status: 'error', message: 'Note not found' });
    }

    return res.status(200).json({ status: 'success', data: note });
  } catch (error) {
    return handleControllerError(res, error);
  }
}
