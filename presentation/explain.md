# Model and Data Architecture Explanation

This document provides a detailed breakdown of the machine learning models, datasets, and conversational structures utilized within this AI Language Learning Platform.

## 1. Machine Learning Models

The project utilizes a hybrid approach for translation and language analysis, ensuring robustness and continuous availability.

### A. The Core Model: PyTorch Transformer (`model.pt`)
- **What it is:** A custom-built Sequence-to-Sequence (Seq2Seq) Transformer model implemented in Python using the PyTorch library.
- **What it does:** It handles the complex task of translating full sentences between English and German in real-time. It takes an input sequence in one language, encodes it into a mathematical representation, and decodes it into the target language.
- **Advantage over other models:** 
  - **Contextual Understanding:** Unlike simple word-by-word translation, Transformers use an "attention mechanism" to understand the context of a word based on surrounding words. This results in much more natural and accurate translations for full sentences compared to older Recurrent Neural Networks (RNNs) or rule-based systems.
  - **Self-Contained:** Because it's a local `model.pt` file, the application does not rely on paid external APIs (like Google Cloud Translation or OpenAI) for its core feature, saving costs and ensuring data privacy.

### B. The Fallback Model: Dictionary Lookup System
- **What it is:** A programmatic dictionary-based lookup system implemented in Python (`translate.py`).
- **What it does:** If the PyTorch model is unavailable (e.g., PyTorch isn't installed, the `model.pt` file is missing, or the model fails to load), the system automatically switches to this method. It searches through local JSON datasets to find exact sentence matches or performs a word-by-word translation for very short phrases (under 5 words).
- **Advantage over other models:** 
  - **Zero Dependencies:** It requires no heavy machine learning libraries or processing power.
  - **Guaranteed Response:** It ensures the application never crashes completely during a translation request, providing a graceful degradation of service.

### C. Language Detection Model: `franc`
- **What it is:** A lightweight Node.js package (`franc`) used in the backend (`evaluate.js`).
- **What it does:** It analyzes text input during conversational practice to detect which language the user is speaking (English or German).
- **Advantage:** Extremely fast and runs directly in the Node.js environment without needing a separate Python process. It is crucial for scoring users based on whether they actually spoke the target language.

---

## 2. Datasets Used

The application relies on several distinct JSON datasets located in the `backend/data/` directory to structure the learning experience and support the fallback translation mechanism.

### The JSON Datasets (`vocabulary`, `words`, `sentence`, `scenario`)
- **What they contain:** These files (e.g., `vocabulary_en.json`, `sentence_de.json`) contain structured arrays of learning items. Each item typically includes:
  - `target`: The word/phrase to be learned.
  - `translation`: The equivalent in the other language.
  - `hint`: Phonetic pronunciation guides or spelling hints.
- **What they do in the project:**
  - **Module Content:** They populate the UI for the 4 specific learning modules (Vocabulary, Words, Sentences, Scenarios). For example, the Vocabulary module pulls directly from `vocabulary_[lang].json` to show flashcards.
  - **Fallback Translation:** As mentioned above, the Python script reads these exact files to build an emergency dictionary if the main AI model fails.

### The Training Dataset: `deu.txt` (referenced in `rebuild_vocab.py`)
- **What it is:** A standard bilingual sentence pairs dataset (typically from sources like Tatoeba).
- **What it does:** This large text file contains thousands of English-German sentence pairs. It is used to generate the `en_vocab.pkl` and `de_vocab.pkl` files, which map words to numerical IDs that the PyTorch model can understand. It is the raw data upon which the Transformer model was originally trained.

---

## 3. Conversational Topics

The platform features a "Real-time Friends Connection" where users can practice speaking with each other.

### Where do the chat topics come from?
The topics are **hardcoded directly into the backend socket logic** (`backend/sockets/friendSocket.js`).

When two users are matched in the queue, the server randomly selects one topic from the following predefined list:
1. Hobbies and interests
2. Travel experiences
3. Favorite food and cooking
4. Technology in daily life
5. Movies and music
6. Plans for the weekend

### How does the topic affect the system?
The chosen topic isn't just a suggestion; it is actively used by the evaluation system (`backend/nlp/evaluate.js`). 
- The system checks the user's speech transcript against a predefined list of keywords associated with that specific topic (e.g., if the topic is "food", it looks for words like "eat", "cook", "restaurant", "lecker").
- Users are awarded a higher score (up to 3 points out of 10) if their speech demonstrates **topic relevance**.

---

## 4. Text-to-Speech (TTS) and Speech-to-Text (STT) Mechanisms

The platform relies on native browser capabilities for its speech features rather than integrating heavy, pre-trained AI speech models (like OpenAI's Whisper or Google Cloud TTS) directly into the codebase. 

### Mechanism Used: The Web Speech API
Both text-to-speech and speech-to-text functionalities are implemented in the frontend using the browser's built-in **Web Speech API** (specifically located in `frontend/src/hooks/useSpeech.js`).

### A. Speech-to-Text (STT) - "Listening"
- **How it works:** It uses the `window.SpeechRecognition` (or `webkitSpeechRecognition`) interface. When a user clicks to speak, the browser captures the audio from their microphone.
- **Is there a pre-trained model?** Yes, but it is **not hosted by this project**. The actual transcription is handled by the browser's underlying engine. For example, if a user is on Google Chrome, Chrome sends the audio to Google's highly advanced, pre-trained cloud speech servers (or uses an on-device Google model) to transcribe the speech in real-time and return the text string.
- **Advantage:** Zero latency issues from custom backend processing, no server costs for transcription, and no need to bundle large audio models into the app.

### B. Text-to-Speech (TTS) - "Speaking"
- **How it works:** It uses the `window.speechSynthesis` interface (`SpeechSynthesisUtterance`). 
- **Is there a pre-trained model?** Similar to STT, it uses the voices that are pre-installed on the user's operating system or provided by the browser. The codebase actively looks for high-quality voices (e.g., voices with "Google" in the name) and adjusts the speaking rate (slowed down to `0.9` rate for easier language learning).
- **Advantage:** Instantaneous playback and offline capability (depending on the voices installed on the user's device) without hitting external API limits.

---

## 5. System Architecture & API Connections

The platform is built on a modern MERN stack (MongoDB, Express, React, Node.js) with a Python integration layer. Here is a breakdown of how all these components communicate and the specific NPM packages that enable those connections:

### A. Frontend (React) to Backend (Node.js)
The frontend communicates with the backend via two distinct channels:
1. **RESTful HTTP API:** For standard data fetching (e.g., user login, fetching exercise modules, fetching vocabulary lists), the React frontend uses the `axios` NPM package. Axios sends HTTP GET/POST requests to the Express.js routes defined in the backend.
2. **Real-Time WebSockets:** For the live "Chatbot/Friends" feature, standard HTTP is too slow. Instead, the frontend uses the `socket.io-client` package, which establishes a persistent, two-way connection with the `socket.io` package on the backend. This allows instant matchmaking, live turn-taking, and immediate broadcasting of translated messages.

### B. Backend (Node.js) to Database (MongoDB)
All persistent data (User accounts, Friend Session histories, Scores) is stored in a MongoDB database.
- **Mechanism & Package:** The Node.js backend connects to MongoDB using the `mongoose` NPM package. Mongoose acts as an Object Data Modeling (ODM) library, allowing the backend to interact with the database using structured JavaScript objects and schemas instead of raw database queries.

### C. Backend (Node.js) to NLP Model (Python)
Since the main server is in JavaScript (Node.js) but the AI model is in Python (PyTorch), they cannot run in the same memory space. 
- **Mechanism:** The backend uses Node.js's native `child_process` module (specifically the `spawn` method). 
- **How it connects:** When the server starts, Node.js spawns a hidden Python process running `translate.py`. When a translation is needed, Node.js sends a JSON string via the "Standard Input" (`stdin`) to the Python script. Python processes the translation using the PyTorch model and prints a JSON string back to its "Standard Output" (`stdout`), which Node.js catches and forwards back to the user via Axios or WebSockets.

### D. Frontend (React) to Speech Engine (TTS / STT)
As detailed in Section 4, the connection between the React code and the Speech engines does **not** use NPM packages or external HTTP APIs. 
- **Mechanism:** It relies entirely on native browser interfaces (`window.SpeechRecognition` and `window.speechSynthesis`). The React hook (`useSpeech.js`) simply triggers these built-in browser functions, bridging the UI state with the OS-level hardware (microphone/speakers).
