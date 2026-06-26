# AI Voice Interview Bot

A React app that lets you practice job interview answers using your voice. It converts speech to text (Web Speech API), sends your answer to Google Gemini for feedback, and reads the response aloud (Browser Speech Synthesis).

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React + Vite |
| Speech-to-Text | Browser Web Speech API |
| AI | Google Gemini API (free tier) |
| Text-to-Speech | Browser SpeechSynthesis API |
| Deployment | Vercel |

## Architecture

```
User → Microphone → Web Speech API → React App → Gemini API
                                                      ↓
User hears answer ← Speech Synthesis ← AI Response
```

## Folder Structure

```
voice-bot/
├── src/
│   ├── components/
│   │   ├── VoiceBot.jsx    # Main UI + speech logic
│   │   └── VoiceBot.css
│   ├── services/
│   │   └── gemini.js       # Gemini API calls
│   ├── App.js
│   ├── App.css
│   └── index.js
├── index.html
├── package.json
├── vite.config.js
└── .env.example
```

---

## Step-by-Step Setup (Local)

### Step 1 — Get a free Gemini API key

1. Go to [Google AI Studio](https://aistudio.google.com/apikey)
2. Sign in with your Google account
3. Click **Create API key**
4. Copy the key (starts with `AIza...`)

### Step 2 — Install Node.js

If you don't have Node.js:

1. Download from [nodejs.org](https://nodejs.org/) (LTS version)
2. Install and restart your terminal
3. Verify: `node -v` and `npm -v`

### Step 3 — Configure environment variables

1. Open the `voice-bot` folder in terminal
2. Copy the example env file:

   ```bash
   copy .env.example .env
   ```

   (On Mac/Linux: `cp .env.example .env`)

3. Open `.env` and replace the placeholder:

   ```
   VITE_GEMINI_API_KEY=AIzaSy...your_actual_key
   ```

### Step 4 — Install dependencies

```bash
cd voice-bot
npm install
```

### Step 5 — Run locally

```bash
npm run dev
```

Open the URL shown (usually `http://localhost:5173`) in **Google Chrome** or **Microsoft Edge** (required for Web Speech API).

### Step 6 — Use the app

1. Click **Start Listening**
2. Allow microphone access when prompted
3. Speak your answer to the interview question
4. Wait for Gemini feedback (shown on screen and spoken aloud)
5. Click **Next Question** to practice another question

---

## Step-by-Step Deployment (Vercel)

### Step 1 — Push to GitHub

```bash
cd voice-bot
git init
git add .
git commit -m "Add AI voice interview bot"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/voice-bot.git
git push -u origin main
```

### Step 2 — Import on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **Add New → Project**
3. Import your GitHub repository
4. Vercel auto-detects Vite — keep defaults:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

### Step 3 — Add environment variable on Vercel

1. In project settings → **Environment Variables**
2. Add:
   - **Name:** `VITE_GEMINI_API_KEY`
   - **Value:** your Gemini API key
3. Redeploy if needed

### Step 4 — Deploy and share

1. Click **Deploy**
2. Copy your live URL (e.g. `https://voice-bot-xyz.vercel.app`)
3. Share the URL — works best in Chrome/Edge on desktop

---

## Build for production (optional)

```bash
npm run build
npm run preview
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| **Quota exceeded / limit: 0** | Your free-tier quota is not active. Go to [Google AI Studio](https://aistudio.google.com) → **Settings** → link a **Billing account** (you won't be charged on free tier). Or create a **new API key** and wait 1 minute. Check usage at [ai.dev/rate-limit](https://ai.dev/rate-limit). |
| Microphone not working | Use Chrome/Edge; allow mic permission |
| "Speech Recognition not supported" | Safari/Firefox don't support Web Speech API well — use Chrome |
| Gemini API error | Check `.env` key; ensure Gemini API is enabled in Google AI Studio |
| No speech detected | Speak clearly; reduce background noise |
| HTTPS required on deploy | Vercel provides HTTPS automatically; mic works on deployed site |

---

## Browser Support

- **Chrome / Edge:** Full support (recommended)
- **Firefox / Safari:** Limited or no Web Speech API support

---

## License

MIT — free to use for learning and portfolio projects.
