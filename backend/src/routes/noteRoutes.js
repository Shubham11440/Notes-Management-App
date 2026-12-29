import { Router } from 'express';
import {
  getNotes,
  getNoteById,
  createNote,
  updateNote,
  patchNote,
  deleteNote,
} from '../controllers/noteController.js';

const router = Router();

router.get('/', getNotes);
router.get('/:id', getNoteById);
router.post('/', createNote);
router.put('/:id', updateNote);
router.patch('/:id', patchNote);
router.delete('/:id', deleteNote);

export default router;
