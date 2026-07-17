# ScribbleMind | AI Study Assistant

ScribbleMind is a production-quality, responsive study tool built using **React 19, Vite, Tailwind CSS v4, Framer Motion**, and a **Node.js/Express** backend powered by the **Groq API**. It transforms study notes or textbook concepts into instant summaries, interactive 3D flashcards, and personalized quizzes.

---

## Project Overview

ScribbleMind takes user notes (up to 8,000 characters) and constructs a structured JSON payload via the Llama 3 model on Groq. The frontend parses this payload and presents interactive, stateful panels for self-assessment.

Key Features:
- **Rich Text Area Inputs**: Character tracking and examples validation.
- **Concept Synthesis**: High-quality structured summaries.
- **3D Flipping Flashcards**: Implements Framer Motion layout transformations and keyboard triggers (Space/Left/Right).
- **Targeted Quizzing**: Real-time feedback, detailed explanation blocks, and a **partial retry mechanism** targeting only incorrect answers.
- **Local Storage Integration**: Saves generated study guides, allowing users to restore previous logs or delete entries.
- **Theme Persistence**: Light and dark mode support using CSS custom properties with Tailwind v4.
- **Defensive Error Handling**: Automated single retry on AI parsing errors, client side timeout aborts, connection failure screens, and clean cancellation triggers.

---

## Tech Stack

### Frontend
- **React 19**: Modern component composition and hooks.
- **Vite**: Ultra-fast bundler and hot-module reloading.
- **Tailwind CSS v4**: Utility-first CSS using the new `@tailwindcss/vite` plugin (eliminating `tailwind.config.js` in favor of `@theme` CSS declarations).
- **Framer Motion**: Smooth 3D flips, list animations, and fade/slide transitions.
- **Lucide React**: Vector icons.
- **Axios**: Network request client with cancellation controls.

### Backend
- **Node.js & Express.js**: REST API server.
- **Groq SDK / REST API**: Connection to high-performance LLMs (defaulting to Llama-3.3-70b-versatile).
- **Zod**: Type validation and JSON schema assertions.
- **dotenv & cors**: Configuration and request permissions.

---

## Folder Structure

```
study-assistant/
├── README.md
├── backend/
│   ├── .env.example
│   ├── .env
│   ├── package.json
│   └── server.js
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── index.css
        ├── App.jsx
        ├── components/
        │   ├── ThemeToggle.jsx
        │   ├── LoadingSkeleton.jsx
        │   ├── HistorySidebar.jsx
        │   ├── FlashcardView.jsx
        │   └── QuizView.jsx
        ├── pages/
        │   ├── LandingPage.jsx
        │   └── ResultPage.jsx
        ├── hooks/
        │   ├── useGenerateStudy.js
        │   ├── useFlashcards.js
        │   ├── useQuiz.js
        │   └── useLocalStorage.js
        └── services/
            └── api.js
```

---

## Setup & Running the Project

### Prerequisites
- Node.js (version 18 or higher recommended)
- NPM (version 9 or higher)

### 1. Setup Backend

1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy the sample environment file:
   ```bash
   cp .env.example .env
   ```
4. Open the `.env` file and enter your Groq API Key:
   ```env
   PORT=5000
   GROQ_API_KEY=gsk_your_actual_api_key_here
   GROQ_MODEL=llama-3.3-70b-versatile
   ```
5. Start the backend development server:
   ```bash
   npm run dev
   ```
   The backend will run on `http://localhost:5000`.

### 2. Setup Frontend

1. Navigate to the `frontend/` directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The application will automatically open in your default browser at `http://localhost:3000`.

---

## AI Usage Disclosure

ScribbleMind utilizes the **Llama 3.3 70B** model on **Groq** via a structured completion endpoint. 
- **System Prompt**: Enforces the return of raw, unformatted JSON that matches the database Zod schema precisely.
- **Fail-Safe Validation**: The backend validates the structural integrity of the AI response with Zod. If Zod parses a validation exception (e.g. incorrect property type or empty arrays), the backend performs **exactly one corrective retry**, feeding the failed JSON payload and structural error message back into the model context to ask for correction.
- **Defensive normalisation**: On successful generation, the backend automatically normalizes the index arrays to guarantee sequential keys starting from 1 before sending data to the client.

---

## Known Limitations

- **Text Length Limitation**: Notes are capped at 8,000 characters to prevent context window saturation and response timeout.
- **Rate Limits**: Heavy generation queries might hit the Groq API TPM/RPM limits (handled by our client-side `HTTP 429` error display).
- **JSON Formatting Drift**: Under high temperature or tiny prompts, models can occasionally add markdown fences. The backend includes regex stripping code to clean up boundaries before JSON parsing.

---

## Future Improvements

- **PDF/PPTX Document Upload**: Parse file contents directly to text before query compilation.
- **Audio Transcript Syncing**: Accept voice recordings, convert to text via Whisper API, and generate study resources.
- **User Authentication**: Enable cloud synchronization of history logs instead of local storage persistence.
- **Spaced Repetition Integration**: Add Leitner system schedules for long-term card retrieval.

---

## Development Time Spent

- **Research & System Architecture**: 1.5 hours
- **Backend Setup, Schema, & Corrective Retry Logic**: 2.0 hours
- **Frontend Configuration (Vite + Tailwind v4 + Theme Customization)**: 1.0 hours
- **Interactive Component Engineering (3D Cards + Quiz Retry Hooks)**: 2.0 hours
- **Accessibility Reviews & Polishing**: 1.0 hours
- **Total Time Spent**: **7.5 hours**
