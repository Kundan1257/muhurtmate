<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1_oqwRKOn3VwKfU9JutLRH0k5d5DLCPWP

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. For local `vite` development, set `VITE_GEMINI_API_KEY` in `.env.local`; this key is used only on `localhost`. In production, set `GEMINI_API_KEY` as a Vercel environment variable for the serverless `/api/ask` route. Do not add a Gemini key to production client environment variables.
3. Run the app:
   `npm run dev`
