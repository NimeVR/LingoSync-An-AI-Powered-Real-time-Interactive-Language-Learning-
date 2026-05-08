# User Access & Architecture

- **User Access:** User opens the AI Language Learning Platform URL.
- **Frontend (React.js):** User interacts with UI (Login / Register / Modules / Chat / Friends).
- **Backend Server (Node.js + Express):** API Gateway handles requests and routes to appropriate services.
- **Authentication & Authorization:** JWT based authentication, role management, session handling.

### Services:
- **NLP Chatbot:** Text/Voice Input, STT, Translation (EN ↔ DE), TTS.
- **Learning Modules:** Vocabulary, Sentence Formation, Scenario Conversation, Speech Practice, Assessment & Scoring.
- **Friend Connection:** Queue matching via Socket.IO.
- **Real-time Conversation:** Turn-based speaking, STT.
- **NLP Evaluation:** Language Check, Relevance, Scoring.
- **NLP & AI Services Layer (Python):** Translation Model, STT/TTS (Web Speech API), Evaluation Engine.
- **Database (MongoDB):** Stores users, conversations, scores, etc.
