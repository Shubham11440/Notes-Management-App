# Notes Management Application

A full-stack notes management application with an Expo React Native mobile client and an Express.js / MongoDB backend.

> **Status:** Phase 1 — project initialization. The frontend template and backend skeleton are in place; note management features are not implemented yet.

## Tech Stack

### Frontend
- React Native + Expo (SDK ~58)
- JavaScript
- React Navigation
- Axios
- AsyncStorage

### Backend
- Node.js
- Express.js 5
- MongoDB with Mongoose
- dotenv

## Project Structure

```text
.
├── backend/
│   ├── src/
│   │   └── index.js          # Express server entry point
│   ├── .env.example          # Environment variable template
│   ├── package.json
│   └── package-lock.json
├── frontend/                 # Expo React Native application
│   ├── App.js                # Root component
│   ├── index.js              # Expo entry point
│   ├── app.json              # Expo configuration
│   ├── assets/               # Icons and splash assets
│   ├── package.json
│   └── ...
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js 22 or later
- npm 11 or later
- MongoDB running locally or a MongoDB Atlas connection string
- Expo Go on a physical device, or an Android/iOS emulator

## Getting Started

### 1. Backend

```bash
cd backend
npm install
```

Create a local environment file from the template:

```bash
cp .env.example .env
# Windows PowerShell:
Copy-Item .env.example .env
```

Update `.env` with your MongoDB connection string, then start the development server:

```bash
npm run dev
```

The API listens on `http://localhost:5000` by default. The server requires a successful MongoDB connection before it starts listening.

### 2. Frontend

```bash
cd frontend
npm install
npm start
```

Then scan the QR code with Expo Go, or press `a` for Android or `i` for iOS in the Expo CLI.

## Environment Variables

All backend variables live in `backend/.env` (excluded from version control).

| Variable      | Description                        | Default                                         |
| ------------- | ---------------------------------- | ----------------------------------------------- |
| `PORT`        | Port for the Express server        | `5000`                                          |
| `MONGODB_URI` | MongoDB connection string          | `mongodb://127.0.0.1:27017/notes_management`    |

## Available Scripts

### Backend

| Command       | Description                              |
| ------------- | ---------------------------------------- |
| `npm start`   | Run the server with Node.js              |
| `npm run dev` | Run the server with Node.js watch mode   |

### Frontend

| Command         | Description                        |
| --------------- | ---------------------------------- |
| `npm start`     | Start the Expo development server  |
| `npm run android` | Start the app on Android         |
| `npm run ios`   | Start the app on iOS               |
| `npm run web`   | Start the app in a web browser     |

## API Endpoints

| Method | Endpoint  | Description                                      |
| ------ | --------- | ------------------------------------------------ |
| `GET`  | `/health` | Returns `{ "status": "ok" }` when the server is up |

The frontend entry point is the default Expo template screen. Navigation and API integration will be added in later phases.
