import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      default: '',
      trim: true,
      maxlength: 200,
    },
    body: {
      type: String,
      default: '',
      maxlength: 20000,
    },
    color: {
      type: String,
      enum: ['paper', 'sand', 'sage', 'clay', 'lilac', 'mist'],
      default: 'paper',
    },
    pinned: {
      type: Boolean,
      default: false,
    },
    clientId: {
      type: String,
      trim: true,
      maxlength: 128,
    },
  },
  {
    timestamps: true,
  },
);

noteSchema.index({ clientId: 1 }, { unique: true, sparse: true });

const Note = mongoose.model('Note', noteSchema);

export default Note;
