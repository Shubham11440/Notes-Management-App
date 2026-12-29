import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
import Note from './models/Note.js';

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    await Note.init();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch {
    console.error('Failed to start server. Exiting.');
    process.exit(1);
  }
}

startServer();
