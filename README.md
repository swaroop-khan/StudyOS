# StudyOS 📚

**AI Academic Intelligence Toolkit** — a responsive, single-page study dashboard for understanding concepts, summarizing notes, practicing with quizzes, planning study time, and reviewing performance.

- **Live app:** [studyos-seven-lake.vercel.app](https://studyos-seven-lake.vercel.app)
- **GitHub:** [swaroop-khan/StudyOS](https://github.com/swaroop-khan/StudyOS)
- **Course:** Portfolio Building

## 👥 Team members
<<<<<<< HEAD
=======

>>>>>>> 4e86565 (Add repository owner to team list)
- [Swaroop Khan](https://github.com/swaroop-khan) (`swaroop-khan`)
- [Vivan Srujan](https://github.com/Vivan-Srujan) (`Vivan-Srujan`)
- [Venkat Sandeep](https://github.com/Venkat-Sandeep32) (`Venkat-Sandeep32`)
- [Suman Das](https://github.com/sumandammm-rgb) (`sumandammm-rgb`)
- [juztamm-sudo](https://github.com/juztamm-sudo) (`juztamm-sudo`)

## ✨ Features

- **AI Concept Explainer:** plain-language explanations, analogies, core rules, and step-by-step flows, with ELI5, exam revision, and deep-dive levels.
- **Notes Summarizer:** paste notes or upload `.txt` / `.md` files, then create key takeaways, Cornell notes, or a revision cheat sheet.
- **Practice Question Generator:** generate 3, 5, or 8 interactive multiple-choice questions for a topic and review answers with explanations.
- **Personalized Study Planner:** organize subjects by exam date and confidence, set daily study hours, and create a printable five-day schedule.
- **Quiz Performance Analyzer:** track accuracy by topic, review quiz history, and get a targeted remediation plan.
- **Demo Mode:** use curated examples without an API key. Performance analytics start empty and include only quizzes you complete.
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

## 🔑 Gemini API configuration

The app uses Google's `@google/genai` SDK with the `gemini-2.5-flash` model. Modules that call Gemini use structured JSON output where applicable. If no key is configured, or Demo Mode is on, the app uses local sample responses.

You can configure a key in either of these ways:

1. **Environment variable:** create `.env.local` in the project root and set:

   ```env
   VITE_GEMINI_API_KEY=your_gemini_api_key
   ```

   Restart the dev server after changing the file. For a deployed site, add `VITE_GEMINI_API_KEY` to the hosting provider's environment variables and redeploy so Vite can include it in the build.

2. **In-app setting:** enter the key in the sidebar. The key is stored in that browser's `localStorage` and is used when Demo Mode is turned off.

This is a browser-based app: Vite `VITE_` variables and keys entered in the sidebar are available to the client. Use a key with appropriate restrictions and usage limits; do not commit real keys or `.env.local` files.

## 💾 Saved data

Quiz history, the sidebar API key, and the Demo Mode preference are saved in browser `localStorage`. Quiz results completed in the Practice Question Generator are added to the Performance Analyzer. Use **Clear quiz history** to remove saved quiz results from this browser. Data is local to the browser and is not synced between devices.

## 🚀 Deploy with Vercel

Import the GitHub repository in Vercel, or deploy from the project directory with the Vercel CLI:

```bash
npm install
npm run build
vercel --prod
```

The project uses Vite's `dist` output. `vercel.json` includes an SPA rewrite so direct page loads resolve to the app. Add any `VITE_GEMINI_API_KEY` environment variable in the Vercel project settings before deploying if you want Gemini available by default.

## 📝 Build report

StudyOS was developed as a Portfolio Building course project. The work included:

1. **Product and interface:** planned the five study workflows, built the responsive React/Vite dashboard, and refined it into a readable light theme for desktop and mobile.
2. **Learning tools:** implemented the concept explainer, notes summarizer, interactive question generator, personalized planner, and performance analyzer, with Gemini integration and curated Demo Mode examples.
3. **Reliable study data:** removed seeded sample scores so analytics reflect completed user quizzes, added local history clearing, and replaced generic tree-traversal filler with a concrete explanation and traversal examples.
4. **Release:** added Vercel SPA routing, documented setup and deployment, published the repository on GitHub, and deployed the production app to Vercel.

## Project structure

```text
src/
  components/       App modules and shared UI components
  services/         Gemini SDK requests, response schemas, and demo data
  App.jsx           Navigation, app state, and module routing
  main.jsx          React entry point
  styles.css        Theme, component styles, responsive layout, print styles
vercel.json         Vercel SPA rewrite
```
