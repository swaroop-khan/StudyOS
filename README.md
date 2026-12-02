# StudyOS

**AI Academic Intelligence Toolkit** — a responsive, single-page study dashboard for understanding concepts, summarizing notes, practicing with quizzes, planning study time, and reviewing performance.

- **Live app:** [studyos-seven-lake.vercel.app](https://studyos-seven-lake.vercel.app)
- **GitHub:** [swaroop-khan/StudyOS](https://github.com/swaroop-khan/StudyOS)

## Features

- **AI Concept Explainer:** plain-language explanations, analogies, core rules, and step-by-step flows, with ELI5, exam revision, and deep-dive levels.
- **Notes Summarizer:** paste notes or upload `.txt` / `.md` files, then create key takeaways, Cornell notes, or a revision cheat sheet.
- **Practice Question Generator:** generate 3, 5, or 8 interactive multiple-choice questions for a topic and review answers with explanations.
- **Personalized Study Planner:** organize subjects by exam date and confidence, set daily study hours, and create a printable five-day schedule.
- **Quiz Performance Analyzer:** track accuracy by topic, review quiz history, and get a targeted remediation plan.
- **Demo Mode:** use the app without an API key. Sample quiz history is provided on first launch.
- **Responsive light interface:** works across desktop, tablet, and mobile layouts.

## Run locally

Requires Node.js and npm.

```bash
npm install
npm run dev
```

Vite prints the local development URL in the terminal. To create and serve a production build locally:

```bash
npm run build
npm run preview
```

## Gemini API configuration

The app uses Google's `@google/genai` SDK with the `gemini-2.5-flash` model. Modules that call Gemini use structured JSON output where applicable. If no key is configured, or Demo Mode is on, the app uses local sample responses.

You can configure a key in either of these ways:

1. **Environment variable:** create `.env.local` in the project root and set:

   ```env
   VITE_GEMINI_API_KEY=your_gemini_api_key
   ```

   Restart the dev server after changing the file. For a deployed site, add `VITE_GEMINI_API_KEY` to the hosting provider's environment variables and redeploy so Vite can include it in the build.

2. **In-app setting:** enter the key in the sidebar. The key is stored in that browser's `localStorage` and is used when Demo Mode is turned off.

This is a browser-based app: Vite `VITE_` variables and keys entered in the sidebar are available to the client. Use a key with appropriate restrictions and usage limits; do not commit real keys or `.env.local` files.

## Saved data

Quiz history, the sidebar API key, and the Demo Mode preference are saved in browser `localStorage`. Quiz results completed in the Practice Question Generator are added to the Performance Analyzer. Resetting sample data restores the sample records while preserving practice results. Data is local to the browser and is not synced between devices.

## Deploy

### Vercel

Import the GitHub repository in Vercel, or deploy from the project directory with the Vercel CLI:

```bash
npm install
npm run build
vercel --prod
```

The project uses Vite's `dist` output. `vercel.json` includes an SPA rewrite so direct page loads resolve to the app. Add any `VITE_GEMINI_API_KEY` environment variable in the Vercel project settings before deploying if you want Gemini available by default.

### Netlify

Build with `npm run build` and publish the `dist` directory. `public/_redirects` provides the SPA fallback for direct page loads.

## Project structure

```text
src/
  components/       App modules and shared UI components
  services/         Gemini SDK requests, response schemas, and demo data
  App.jsx           Navigation, app state, and module routing
  main.jsx          React entry point
  styles.css        Theme, component styles, responsive layout, print styles
public/
  _redirects        Netlify SPA fallback
vercel.json         Vercel SPA rewrite
```
