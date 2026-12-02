# StudyOS

AI Academic Intelligence Toolkit built with React, Vite, Tailwind CSS, Lucide, Recharts, and Google's Gemini SDK.

## Run locally

```bash
npm install
npm run dev
```

## Configure Gemini

Set `VITE_GEMINI_API_KEY` in `.env.local` or in your hosting provider's build environment. You can also enter a key in the app sidebar; the sidebar stores that key in the current browser's local storage. Demo Mode works without a key.

## Production build

```bash
npm run build
npm run preview
```

Vercel and Netlify SPA rewrite configurations are included.
