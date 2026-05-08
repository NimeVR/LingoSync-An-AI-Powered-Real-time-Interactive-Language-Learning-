# AI Language Learning Platform

A comprehensive web-based platform for learning German and English using AI translations, interactive modules, and real-time social practice.

## Features
- **AI Chatbot Translator**: Real-time translation between English and German using a PyTorch model fallback to a local dictionary.
- **Interactive Modules**: 4 specialized learning modules (Vocabulary, Words, Sentences, Scenarios) with speech-to-text evaluation.
- **Real-time Friends Connection**: Turn-based conversational practice with random topics and live scoring.
- **Auth System**: Complete registration, login, email verification, and password reset.

## Tech Stack
- **Frontend**: React.js, Axios, Socket.io-client, Web Speech API.
- **Backend**: Node.js, Express, MongoDB (Mongoose), Socket.io, Nodemailer, bcryptjs, franc.
- **NLP**: Python (PyTorch), child_process integration.

## Installation & Setup

### Prerequisites
- Node.js (v16+)
- MongoDB (running locally or a URI)
- Python 3 (with `torch` installed for best NLP results)

### Backend Setup
1. Navigate to `backend/`.
2. Run `npm install`.
3. Create a `.env` file based on `.env.example`.
4. **IMPORTANT**: Place your `model.pt` file in `backend/nlp/model.pt`.
5. Run `npm run dev` to start the server on port 5000.

### Frontend Setup
1. Navigate to `frontend/`.
2. Run `npm install`.
3. Run `npm start` to start the React dev server on port 3000.

## NLP Implementation Notes
- The translation logic is handled by `backend/nlp/translate.py`.
- If `torch` is not installed or `model.pt` is missing, the system gracefully falls back to a 500-word dictionary lookup.
- Language detection is powered by the `franc` package.
- Speech synthesis (TTS) and Recognition (STT) use the browser's native Web Speech API.

## Project Structure
- `backend/controllers`: API logic.
- `backend/sockets`: Real-time matchmaking.
- `frontend/src/context`: Global state and socket management.
- `frontend/src/hooks`: Custom abstractions for speech and sockets.

## Known Limitations
- Web Speech API support varies across browsers (Chrome is recommended).
- Email verification requires valid SMTP credentials in `.env`.
- PyTorch model interface in `translate.py` is a placeholder for the specific architecture of `model.pt`.
