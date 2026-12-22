# ABO 7RB AI

## Render deployment
- Create a Web Service and choose Node as the runtime (not Docker).
- Build Command: `npm install`
- Start Command: `npm start`
- Add environment variables:
  - `OPENAI_API_KEY`: your secret API key
  - `OPENAI_MODEL`: `gpt-4.1-mini`
- Keep Root Directory blank when the files are in the repository root.

Do not upload your API key to GitHub or share it publicly. GitHub Pages cannot run this Node.js backend; deploy it as a Render Web Service.
