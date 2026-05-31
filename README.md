# EduVerse AI - Interactive Gamified Learning Platform

EduVerse AI is a futuristic, immersive, and AI-powered education platform designed to make complex science and technology topics visual, interactive, and gamified.

---

## 🚀 Key Features

1. **Biology 3D Cell Explorer**: fully interactive WebGL eukaryotic cell. Inspect organelles in 3D (Nucleus, Mitochondria, Golgi Apparatus, Lysosomes, ER, Ribosomes, Cell Membrane) with mode-adaptive explanations (Beginner, Intermediate, Advanced) and a voice player. Play the **"Find the Organelle"** challenge minigame to earn XP.
2. **Physics Simulation Lab**: adjust mass, friction, and applied push forces to run a live Newton's Second Law vector simulation. Draw vector forces (Normal, Gravity, Push, Friction), motion trails, and real-time Velocity-Time charts, with automated AI vector explanations.
3. **Data Structures Visualizer**: animate node memory allocation shifts and link pointers for Arrays, Stacks, Queues, Linked Lists, and Binary Trees. Check Big O complexities and inspect memory indexing logic with the AI Heap Debugger.
4. **AI Tutor Chat**: talk to a personalized tutor via text or voice. Record voice queries using the browser **Web Audio API** and get synthesized responses stream via **gTTS** (Google Text-to-Speech).
5. **Smart Quiz Engine**: adaptive quizzes with Easy, Medium, and Hard filters. Explanations appear instantly on answers.
6. **Streak & Gamification Center**: streaks, XP thresholds, level-up multipliers, global ranking leaderboards, and badging metrics unlocked upon quiz accuracy completion.

---

## 🛠 Tech Stack

* **Frontend**: Next.js 15 (App Router), React, TypeScript, Tailwind CSS, Framer Motion, Three.js, React Three Fiber (R3F), Drei, Canvas-Confetti.
* **Backend**: FastAPI (Python), SQLModel ORM, SQLite (local database), uvicorn, gTTS.
* **AI Layer**: Gemini API (with Wikipedia search fallback and templates if keys are not set).

---

## 📁 Project Structure

```
AI_Interactive_Learning_App/
├── backend/
│   ├── app/
│   │   ├── api/          # router endpoints (auth, ai, modules)
│   │   ├── core/         # configuration, security, database sessions
│   │   ├── models/       # SQLModel ORM database definitions
│   │   ├── services/     # Gemini configuration, TTS, STT, web lookup fallbacks
│   │   └── main.py       # FastAPI gateway entry point
│   ├── requirements.txt  # Python requirements
│   └── eduverse.db       # Auto-created SQLite database file
├── frontend/
│   ├── src/
│   │   ├── app/          # Next.js App Router routes & pages
│   │   ├── components/   # R3F CellCanvas, Navbar, layout panels
│   │   ├── context/      # global AuthProvider context
│   │   └── services/     # API request wrapper with local mocks
│   ├── package.json      # NPM dependencies config
│   ├── tailwind.config.ts
│   └── tsconfig.json
└── README.md             # This documentation file
```

---

## ⚙️ Getting Started

### 1. Backend Setup (FastAPI)

Ensure Python 3.10+ is installed.

```bash
# Navigate to backend directory
cd backend

# Install dependencies
pip install -r requirements.txt

# (Optional) Set your Gemini API Key
# Windows CMD:
set GEMINI_API_KEY=your_gemini_api_key
# Windows PowerShell:
$env:GEMINI_API_KEY="your_gemini_api_key"

# Run development server
python -m uvicorn app.main:app --reload
```

FastAPI server runs at `http://localhost:8000`. You can inspect the interactive documentation at `http://localhost:8000/docs`.

### 2. Frontend Setup (Next.js 15)

Ensure Node.js 18+ is installed.

```bash
# Navigate to frontend directory
cd frontend

# Install package dependencies
npm install

# Run dev server
npm run dev
```

Next.js server runs at `http://localhost:3000`.

---

## 💾 Database Schema

The SQLite database initialization automatically creates and seeds 8 interconnected tables:

* `user`: Stores student profiles, hashed passwords, levels, accumulated XP, and login streaks.
* `module`: Groups modules (Biology, Physics, DSA).
* `lesson`: Curriculum checkpoints containing sequence order metadata.
* `quizquestion`: Holds adaptive questions (MCQ, Fill in the blanks) with difficulty filters and explanations.
* `quizattempt`: Logs quiz attempt accuracy, time taken, and awarded XP.
* `achievement`: Badges criteria details.
* `userachievement`: Mapping table tracking student badge unlocks.
* `learningprogress`: Tracks lesson completion status.

---

## 🚀 Sandbox Preview Credentials

For quick evaluation, use the **Fast-Track Demo** login buttons on the sign-in screen, or use these default sandbox credentials:
* **Email**: `student@eduverse.ai`
* **Password**: `demopassword`
"# EduVersAI" 
