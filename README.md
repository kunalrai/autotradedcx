<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run and deploy your app.

View your app in AI Studio: https://ai.studio/apps/drive/1VhYUT4ToZEyGANLYzUeVNCVLBsuHy07Q

## Run Locally

**Prerequisites:** Node.js

1. **Install Frontend Dependencies:**
   `npm install`
2. **Install Server Dependencies:**
   `cd server && npm install`
3. **Set Gemini API Key:**
   Create a `.env` file in the `server` directory and add your Gemini API key:
   `GEMINI_API_KEY=your_api_key`
4. **Run the Frontend:**
   `npm run dev`
5. **Run the Server:**
   In a separate terminal, run:
   `cd server && node index.js`

## Deploy to Render

This application is configured for deployment on Render.

1. **Create a new Blueprint project on Render.**
2. **Connect your GitHub repository.**
3. **Render will automatically detect the `render.yaml` file and create the services.**
4. **Set the `GEMINI_API_KEY` environment variable in the backend service on Render.**
