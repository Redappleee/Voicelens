# VoiceLens

VoiceLens converts images, PDFs, screenshots, scanned documents, books, and handwritten notes into natural audio. It is designed as an accessibility-first SaaS product with OCR, speech playback, saved libraries, premium plans, offline-ready PWA behavior, and a scalable API foundation.

## Stack

- Frontend: React, TypeScript, Tailwind CSS, Framer Motion, React Router, Zustand
- Backend: Node.js, Express, TypeScript
- Database: MongoDB Atlas with Mongoose
- Auth: JWT plus Google login endpoint
- Storage: Cloudinary-ready upload service
- OCR: Tesseract.js in the browser
- Speech: Browser Web Speech API / SpeechSynthesis
- Deployment: Vercel frontend, Render backend

## Getting Started

```bash
npm install
cp .env.example .env
npm run dev:frontend
npm run dev:backend
```

Frontend runs on `http://localhost:5173`.
Backend runs on `http://localhost:4000`.

## Environment

Set frontend variables in `frontend/.env`:

```bash
VITE_API_URL=http://localhost:4000/api
VITE_GOOGLE_CLIENT_ID=your-google-client-id
```

Set backend variables in `backend/.env`:

```bash
PORT=4000
CLIENT_URL=http://localhost:5173
MONGODB_URI=your-mongodb-atlas-uri
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
GOOGLE_CLIENT_ID=your-google-client-id
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
ELEVENLABS_API_KEY=your-elevenlabs-api-key
ELEVENLABS_VOICE_ID=JBFqnCBsd6RMkjVDRZzb
ELEVENLABS_MODEL_ID=eleven_multilingual_v2
```

## Features Included

- JWT authentication, protected routes, profile settings, and Google login endpoint
- SaaS dashboard with recent uploads, saved audio, activity, and language stats
- Drag-and-drop, file picker, clipboard paste, multiple uploads, and camera scan UI
- Tesseract.js OCR service with language mapping and cleanup pipeline
- Web Speech API playback with speed, pitch, volume, voice selection, and word/sentence highlighting
- Optional ElevenLabs neural narration endpoint for human-sounding audio
- PDF upload path prepared for full extraction, with PDF.js dependency included
- Library search, filters, favorites, deletes, recents, and resume progress
- Accessibility settings for large text, high contrast, focus-first UI, keyboard support, and screen-reader-friendly structure
- Dark/light/system theme persistence
- PWA manifest and service worker for installability and cached documents
- Production-oriented Express API with security middleware, rate limits, validation, Mongo models, and Cloudinary-ready services

## Deployment

Frontend can be deployed to Vercel from `frontend/`.
Backend can be deployed to Render from `backend/` with `npm run build` and `npm start`.

The code is intentionally structured so ElevenLabs, server-side PDF extraction, MP3/WAV exports, and school multi-user features can be added behind the existing service interfaces.
